import io
import csv
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session
from typing import Optional, List
from pydantic import BaseModel
from app.database import get_db
from app.models import User, Candidate, CandidateApplication, JobPosting, CandidateNote, TalentPool, TalentPoolCandidate
from app.auth import get_current_user
from app.ai_service import screen_candidate, summarize_candidate

router = APIRouter(prefix="/candidates", tags=["Candidates"])


class CandidateCreate(BaseModel):
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    linkedin_url: Optional[str] = None
    college: Optional[str] = None
    degree: Optional[str] = None
    gpa: Optional[float] = None
    skills: Optional[list] = None
    experience_years: Optional[float] = 0
    resume_text: Optional[str] = None
    notes: Optional[str] = None


class CandidateUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    linkedin_url: Optional[str] = None
    college: Optional[str] = None
    degree: Optional[str] = None
    gpa: Optional[float] = None
    skills: Optional[list] = None
    experience_years: Optional[float] = None
    resume_text: Optional[str] = None
    notes: Optional[str] = None


class ApplyCandidate(BaseModel):
    candidate_id: int
    job_posting_id: int


class UpdateStage(BaseModel):
    stage: str


class NoteCreate(BaseModel):
    content: str


class BulkScreenRequest(BaseModel):
    job_posting_id: int
    candidate_ids: List[int]


class PoolCreate(BaseModel):
    name: str
    description: Optional[str] = None


class PoolAddCandidate(BaseModel):
    candidate_id: int


# ── Candidates CRUD ──

@router.post("")
def create_candidate(data: CandidateCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    candidate = Candidate(user_id=user.id, **data.model_dump())
    db.add(candidate)
    db.commit()
    db.refresh(candidate)
    return _candidate_to_dict(candidate)


@router.get("")
def list_candidates(
    search: Optional[str] = Query(None),
    skills: Optional[str] = Query(None),
    college: Optional[str] = Query(None),
    min_gpa: Optional[float] = Query(None),
    min_exp: Optional[float] = Query(None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    q = db.query(Candidate).filter(Candidate.user_id == user.id)
    if search:
        q = q.filter(
            (Candidate.name.ilike(f"%{search}%")) | (Candidate.email.ilike(f"%{search}%"))
        )
    if college:
        q = q.filter(Candidate.college.ilike(f"%{college}%"))
    if min_gpa:
        q = q.filter(Candidate.gpa >= min_gpa)
    if min_exp:
        q = q.filter(Candidate.experience_years >= min_exp)
    candidates = q.order_by(Candidate.updated_at.desc()).all()

    if skills:
        skill_list = [s.strip().lower() for s in skills.split(",")]
        candidates = [c for c in candidates if c.skills and any(
            sk.lower() in [s.lower() for s in (c.skills or [])] for sk in skill_list
        )]

    return [_candidate_to_dict(c) for c in candidates]


@router.get("/{cid}")
def get_candidate(cid: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    candidate = db.query(Candidate).filter(Candidate.id == cid, Candidate.user_id == user.id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    notes = db.query(CandidateNote).filter(CandidateNote.candidate_id == cid).order_by(CandidateNote.created_at.desc()).all()
    apps = db.query(CandidateApplication).filter(CandidateApplication.candidate_id == cid).all()
    result = _candidate_to_dict(candidate)
    result["notes"] = [{"id": n.id, "content": n.content, "created_at": n.created_at.isoformat()} for n in notes]
    result["applications"] = [
        {
            "id": a.id, "job_posting_id": a.job_posting_id, "stage": a.stage,
            "ai_score": a.ai_score, "ai_summary": a.ai_summary,
            "applied_at": a.applied_at.isoformat() if a.applied_at else None,
            "job_title": db.query(JobPosting.title).filter(JobPosting.id == a.job_posting_id).scalar(),
        } for a in apps
    ]
    return result


@router.patch("/{cid}")
def update_candidate(cid: int, data: CandidateUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    candidate = db.query(Candidate).filter(Candidate.id == cid, Candidate.user_id == user.id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(candidate, key, value)
    db.commit()
    db.refresh(candidate)
    return _candidate_to_dict(candidate)


@router.delete("/{cid}")
def delete_candidate(cid: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    candidate = db.query(Candidate).filter(Candidate.id == cid, Candidate.user_id == user.id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    db.delete(candidate)
    db.commit()
    return {"detail": "Deleted"}


# ── CSV Bulk Import ──

@router.post("/import-csv")
async def import_csv(file: UploadFile = File(...), db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    content = await file.read()
    text = content.decode("utf-8", errors="ignore")
    reader = csv.DictReader(io.StringIO(text))
    imported = 0
    for row in reader:
        name = row.get("name", "").strip() or row.get("Name", "").strip()
        if not name:
            continue
        candidate = Candidate(
            user_id=user.id,
            name=name,
            email=row.get("email", "").strip() or row.get("Email", "").strip() or None,
            phone=row.get("phone", "").strip() or row.get("Phone", "").strip() or None,
            linkedin_url=row.get("linkedin_url", "").strip() or row.get("LinkedIn", "").strip() or None,
            college=row.get("college", "").strip() or row.get("College", "").strip() or None,
            degree=row.get("degree", "").strip() or row.get("Degree", "").strip() or None,
            gpa=float(row["gpa"]) if row.get("gpa") else (float(row["GPA"]) if row.get("GPA") else None),
            skills=[s.strip() for s in (row.get("skills", "") or row.get("Skills", "")).split(",") if s.strip()] or None,
            experience_years=float(row.get("experience_years", 0) or row.get("Experience", 0) or 0),
            source="csv_import",
        )
        db.add(candidate)
        imported += 1
    db.commit()
    return {"imported": imported}


# ── Candidate Applications ──

@router.post("/apply")
def apply_candidate(data: ApplyCandidate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    candidate = db.query(Candidate).filter(Candidate.id == data.candidate_id, Candidate.user_id == user.id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    job = db.query(JobPosting).filter(JobPosting.id == data.job_posting_id, JobPosting.user_id == user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job posting not found")
    existing = db.query(CandidateApplication).filter(
        CandidateApplication.candidate_id == data.candidate_id,
        CandidateApplication.job_posting_id == data.job_posting_id,
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Candidate already applied to this job")
    app = CandidateApplication(candidate_id=data.candidate_id, job_posting_id=data.job_posting_id)
    db.add(app)
    db.commit()
    db.refresh(app)
    return {"id": app.id, "stage": app.stage}


@router.patch("/application/{app_id}/stage")
def update_application_stage(app_id: int, data: UpdateStage, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    app = db.query(CandidateApplication).filter(CandidateApplication.id == app_id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    app.stage = data.stage
    db.commit()
    db.refresh(app)
    return {"id": app.id, "stage": app.stage}


# ── AI Screening ──

@router.post("/screen")
def bulk_screen(data: BulkScreenRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    job = db.query(JobPosting).filter(JobPosting.id == data.job_posting_id, JobPosting.user_id == user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job posting not found")
    results = []
    for cid in data.candidate_ids:
        candidate = db.query(Candidate).filter(Candidate.id == cid, Candidate.user_id == user.id).first()
        if not candidate:
            continue
        score_data = screen_candidate(candidate, job)
        app = db.query(CandidateApplication).filter(
            CandidateApplication.candidate_id == cid,
            CandidateApplication.job_posting_id == data.job_posting_id,
        ).first()
        if not app:
            app = CandidateApplication(candidate_id=cid, job_posting_id=data.job_posting_id)
            db.add(app)
        if isinstance(score_data, tuple):
            score_data = score_data[0]
        app.ai_score = score_data.get("score", 0)
        app.ai_summary = score_data.get("summary", "")
        db.commit()
        results.append({"candidate_id": cid, "name": candidate.name, "score": app.ai_score, "summary": app.ai_summary})
    results.sort(key=lambda x: x.get("score", 0), reverse=True)
    return results


# ── Notes ──

@router.post("/{cid}/notes")
def add_note(cid: int, data: NoteCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    candidate = db.query(Candidate).filter(Candidate.id == cid, Candidate.user_id == user.id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    note = CandidateNote(candidate_id=cid, user_id=user.id, content=data.content)
    db.add(note)
    db.commit()
    db.refresh(note)
    return {"id": note.id, "content": note.content, "created_at": note.created_at.isoformat()}


# ── Talent Pools ──

@router.post("/pools")
def create_pool(data: PoolCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    pool = TalentPool(user_id=user.id, **data.model_dump())
    db.add(pool)
    db.commit()
    db.refresh(pool)
    return _pool_to_dict(pool, db)


@router.get("/pools")
def list_pools(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    pools = db.query(TalentPool).filter(TalentPool.user_id == user.id).order_by(TalentPool.created_at.desc()).all()
    return [_pool_to_dict(p, db) for p in pools]


@router.post("/pools/{pool_id}/add")
def add_to_pool(pool_id: int, data: PoolAddCandidate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    pool = db.query(TalentPool).filter(TalentPool.id == pool_id, TalentPool.user_id == user.id).first()
    if not pool:
        raise HTTPException(status_code=404, detail="Pool not found")
    existing = db.query(TalentPoolCandidate).filter(
        TalentPoolCandidate.pool_id == pool_id, TalentPoolCandidate.candidate_id == data.candidate_id
    ).first()
    if existing:
        return {"detail": "Already in pool"}
    entry = TalentPoolCandidate(pool_id=pool_id, candidate_id=data.candidate_id)
    db.add(entry)
    db.commit()
    return {"detail": "Added"}


@router.delete("/pools/{pool_id}")
def delete_pool(pool_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    pool = db.query(TalentPool).filter(TalentPool.id == pool_id, TalentPool.user_id == user.id).first()
    if not pool:
        raise HTTPException(status_code=404, detail="Pool not found")
    db.delete(pool)
    db.commit()
    return {"detail": "Deleted"}


# ── Helpers ──

def _candidate_to_dict(c: Candidate) -> dict:
    return {
        "id": c.id, "name": c.name, "email": c.email, "phone": c.phone,
        "linkedin_url": c.linkedin_url, "college": c.college, "degree": c.degree,
        "gpa": c.gpa, "skills": c.skills, "experience_years": c.experience_years,
        "resume_text": c.resume_text, "source": c.source,
        "created_at": c.created_at.isoformat() if c.created_at else None,
    }


def _pool_to_dict(p: TalentPool, db: Session) -> dict:
    count = db.query(TalentPoolCandidate).filter(TalentPoolCandidate.pool_id == p.id).count()
    return {
        "id": p.id, "name": p.name, "description": p.description,
        "candidate_count": count,
        "created_at": p.created_at.isoformat() if p.created_at else None,
    }
