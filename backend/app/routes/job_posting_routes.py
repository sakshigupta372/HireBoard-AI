from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime
from app.database import get_db
from app.models import User, JobPosting, CandidateApplication
from app.auth import get_current_user
from app.ai_service import generate_jd

router = APIRouter(prefix="/jobs", tags=["Job Postings"])


class JobPostingCreate(BaseModel):
    title: str
    company: str
    description: Optional[str] = ""
    requirements: Optional[str] = None
    skills: Optional[list] = None
    job_type: Optional[str] = "fulltime"
    location: Optional[str] = None
    remote: Optional[str] = "onsite"
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    duration: Optional[str] = None


class JobPostingUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    requirements: Optional[str] = None
    skills: Optional[list] = None
    job_type: Optional[str] = None
    location: Optional[str] = None
    remote: Optional[str] = None
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    duration: Optional[str] = None
    status: Optional[str] = None


class GenerateJDRequest(BaseModel):
    title: str
    skills: list
    job_type: Optional[str] = "fulltime"
    company: Optional[str] = ""


@router.post("")
def create_job_posting(data: JobPostingCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    job = JobPosting(user_id=user.id, **data.model_dump())
    db.add(job)
    db.commit()
    db.refresh(job)
    return _job_to_dict(job, db)


@router.get("")
def list_job_postings(
    status: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    q = db.query(JobPosting).filter(JobPosting.user_id == user.id)
    if status:
        q = q.filter(JobPosting.status == status)
    if search:
        q = q.filter(
            (JobPosting.title.ilike(f"%{search}%")) | (JobPosting.company.ilike(f"%{search}%"))
        )
    jobs = q.order_by(JobPosting.updated_at.desc()).all()
    return [_job_to_dict(j, db) for j in jobs]


@router.get("/{job_id}")
def get_job_posting(job_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    job = db.query(JobPosting).filter(JobPosting.id == job_id, JobPosting.user_id == user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job posting not found")
    return _job_to_dict(job, db)


@router.patch("/{job_id}")
def update_job_posting(job_id: int, data: JobPostingUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    job = db.query(JobPosting).filter(JobPosting.id == job_id, JobPosting.user_id == user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job posting not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(job, key, value)
    db.commit()
    db.refresh(job)
    return _job_to_dict(job, db)


@router.delete("/{job_id}")
def delete_job_posting(job_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    job = db.query(JobPosting).filter(JobPosting.id == job_id, JobPosting.user_id == user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job posting not found")
    db.delete(job)
    db.commit()
    return {"detail": "Deleted"}


@router.post("/generate-jd")
def generate_job_description(data: GenerateJDRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    result = generate_jd(data.title, data.skills, data.job_type, data.company)
    return result


def _job_to_dict(job: JobPosting, db: Session) -> dict:
    app_count = db.query(CandidateApplication).filter(CandidateApplication.job_posting_id == job.id).count()
    return {
        "id": job.id,
        "title": job.title,
        "company": job.company,
        "description": job.description,
        "requirements": job.requirements,
        "skills": job.skills,
        "job_type": job.job_type,
        "location": job.location,
        "remote": job.remote,
        "salary_min": job.salary_min,
        "salary_max": job.salary_max,
        "duration": job.duration,
        "status": job.status,
        "boosted": job.boosted,
        "views": job.views,
        "applicant_count": app_count,
        "created_at": job.created_at.isoformat() if job.created_at else None,
        "updated_at": job.updated_at.isoformat() if job.updated_at else None,
    }
