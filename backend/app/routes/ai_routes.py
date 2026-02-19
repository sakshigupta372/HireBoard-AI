from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import User, InterviewSession, InterviewMessage
from app.schemas import (
    AIMatchRequest, AIRewriteRequest, AIInterviewStartRequest,
    AIInterviewMessageRequest, AISkillsPlanRequest,
    InterviewSessionOut, InterviewMessageOut,
)
from app.auth import get_current_user
from app.ai_service import analyze_match, rewrite_bullets, start_interview, send_interview_message, generate_skills_plan

router = APIRouter(prefix="/ai", tags=["AI"])


@router.post("/match")
def match_score(data: AIMatchRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return analyze_match(db, user.id, data.application_id)


@router.post("/rewrite-bullets")
def rewrite(data: AIRewriteRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return rewrite_bullets(db, user.id, data.application_id)


@router.post("/interview/start")
def interview_start(data: AIInterviewStartRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return start_interview(db, user.id, data.role, data.company, data.difficulty, data.application_id)


@router.post("/interview/message")
def interview_message(data: AIInterviewMessageRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return send_interview_message(db, user.id, data.session_id, data.message)


@router.get("/interview/{session_id}", response_model=List[InterviewMessageOut])
def get_interview_transcript(session_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    session = db.query(InterviewSession).filter(
        InterviewSession.id == session_id, InterviewSession.user_id == user.id
    ).first()
    if not session:
        return []
    return db.query(InterviewMessage).filter(InterviewMessage.session_id == session_id).order_by(InterviewMessage.created_at).all()


@router.get("/interview", response_model=List[InterviewSessionOut])
def list_interview_sessions(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(InterviewSession).filter(InterviewSession.user_id == user.id).order_by(InterviewSession.created_at.desc()).all()


@router.post("/skills-plan")
def skills_plan(data: AISkillsPlanRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return generate_skills_plan(db, user.id, data.application_id)
