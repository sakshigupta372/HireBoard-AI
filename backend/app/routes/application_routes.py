from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from app.database import get_db
from app.models import User, Application, JobDescription
from app.schemas import (
    ApplicationCreate, ApplicationUpdate, ApplicationOut,
    JDCreate, JDOut,
)
from app.auth import get_current_user

router = APIRouter(prefix="/applications", tags=["Applications"])


@router.post("", response_model=ApplicationOut)
def create_application(data: ApplicationCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    app = Application(user_id=user.id, **data.model_dump())
    db.add(app)
    db.commit()
    db.refresh(app)
    return app


@router.get("", response_model=List[ApplicationOut])
def list_applications(
    status: Optional[str] = Query(None),
    company: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    q = db.query(Application).filter(Application.user_id == user.id)
    if status:
        q = q.filter(Application.status == status)
    if company:
        q = q.filter(Application.company.ilike(f"%{company}%"))
    if search:
        q = q.filter(
            (Application.company.ilike(f"%{search}%")) | (Application.role.ilike(f"%{search}%"))
        )
    return q.order_by(Application.updated_at.desc()).all()


@router.get("/{app_id}", response_model=ApplicationOut)
def get_application(app_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    app = db.query(Application).filter(Application.id == app_id, Application.user_id == user.id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    return app


@router.patch("/{app_id}", response_model=ApplicationOut)
def update_application(app_id: int, data: ApplicationUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    app = db.query(Application).filter(Application.id == app_id, Application.user_id == user.id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(app, key, value)
    db.commit()
    db.refresh(app)
    return app


@router.delete("/{app_id}")
def delete_application(app_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    app = db.query(Application).filter(Application.id == app_id, Application.user_id == user.id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    db.delete(app)
    db.commit()
    return {"detail": "Deleted"}


# ── Job Description ──

@router.post("/{app_id}/jd", response_model=JDOut)
def save_job_description(app_id: int, data: JDCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    app = db.query(Application).filter(Application.id == app_id, Application.user_id == user.id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    existing = db.query(JobDescription).filter(JobDescription.application_id == app_id).first()
    if existing:
        existing.raw_text = data.raw_text
        existing.extracted_keywords = None
        db.commit()
        db.refresh(existing)
        return existing

    jd = JobDescription(application_id=app_id, raw_text=data.raw_text)
    db.add(jd)
    db.commit()
    db.refresh(jd)
    return jd


@router.get("/{app_id}/jd", response_model=JDOut)
def get_job_description(app_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    app = db.query(Application).filter(Application.id == app_id, Application.user_id == user.id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    jd = db.query(JobDescription).filter(JobDescription.application_id == app_id).first()
    if not jd:
        raise HTTPException(status_code=404, detail="No job description found")
    return jd
