from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, Application, Reminder
from app.schemas import ReminderCreate, ReminderUpdate, ReminderOut
from app.auth import get_current_user

router = APIRouter(tags=["Reminders"])


@router.post("/applications/{app_id}/reminders", response_model=ReminderOut)
def create_reminder(app_id: int, data: ReminderCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    app = db.query(Application).filter(Application.id == app_id, Application.user_id == user.id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    reminder = Reminder(application_id=app_id, remind_at=data.remind_at, type=data.type)
    db.add(reminder)
    db.commit()
    db.refresh(reminder)
    return reminder


@router.get("/applications/{app_id}/reminders", response_model=List[ReminderOut])
def list_reminders(app_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    app = db.query(Application).filter(Application.id == app_id, Application.user_id == user.id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    return db.query(Reminder).filter(Reminder.application_id == app_id).order_by(Reminder.remind_at).all()


@router.patch("/reminders/{reminder_id}", response_model=ReminderOut)
def update_reminder(reminder_id: int, data: ReminderUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    reminder = db.query(Reminder).filter(Reminder.id == reminder_id).first()
    if not reminder:
        raise HTTPException(status_code=404, detail="Reminder not found")

    app = db.query(Application).filter(Application.id == reminder.application_id, Application.user_id == user.id).first()
    if not app:
        raise HTTPException(status_code=404, detail="Not authorized")

    if data.status:
        reminder.status = data.status
    db.commit()
    db.refresh(reminder)
    return reminder
