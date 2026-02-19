import io
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, Resume, ResumeVersion
from app.schemas import ResumeUpdate, ResumeOut, ResumeVersionCreate, ResumeVersionOut
from app.auth import get_current_user

router = APIRouter(prefix="/resume", tags=["Resume"])


@router.post("/upload", response_model=ResumeOut)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in ("pdf", "docx", "txt"):
        raise HTTPException(status_code=400, detail="Unsupported file type. Upload PDF, DOCX, or TXT.")

    content = await file.read()
    text = ""

    if ext == "pdf":
        import pdfplumber
        with pdfplumber.open(io.BytesIO(content)) as pdf:
            pages = []
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    pages.append(page_text)
            text = "\n\n".join(pages)
    elif ext == "docx":
        import docx
        doc = docx.Document(io.BytesIO(content))
        text = "\n".join(p.text for p in doc.paragraphs if p.text.strip())
    elif ext == "txt":
        text = content.decode("utf-8", errors="ignore")

    if not text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from file. Try a different format.")

    resume = db.query(Resume).filter(Resume.user_id == user.id).first()
    if not resume:
        resume = Resume(user_id=user.id, current_text=text.strip())
        db.add(resume)
    else:
        resume.current_text = text.strip()
    db.commit()
    db.refresh(resume)
    return resume


@router.get("", response_model=ResumeOut)
def get_resume(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    resume = db.query(Resume).filter(Resume.user_id == user.id).first()
    if not resume:
        resume = Resume(user_id=user.id, current_text="")
        db.add(resume)
        db.commit()
        db.refresh(resume)
    return resume


@router.put("", response_model=ResumeOut)
def update_resume(data: ResumeUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    resume = db.query(Resume).filter(Resume.user_id == user.id).first()
    if not resume:
        resume = Resume(user_id=user.id, current_text=data.current_text)
        db.add(resume)
    else:
        resume.current_text = data.current_text
    db.commit()
    db.refresh(resume)
    return resume


@router.post("/version", response_model=ResumeVersionOut)
def save_version(data: ResumeVersionCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    resume = db.query(Resume).filter(Resume.user_id == user.id).first()
    if not resume or not resume.current_text:
        raise HTTPException(status_code=400, detail="No resume text to snapshot")

    version = ResumeVersion(user_id=user.id, title=data.title, resume_text=resume.current_text)
    db.add(version)
    db.commit()
    db.refresh(version)
    return version


@router.get("/versions", response_model=List[ResumeVersionOut])
def list_versions(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(ResumeVersion).filter(ResumeVersion.user_id == user.id).order_by(ResumeVersion.created_at.desc()).all()
