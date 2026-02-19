from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from datetime import datetime


# ── Auth ──
class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    email: str
    name: str
    created_at: datetime
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ── Applications ──
class ApplicationCreate(BaseModel):
    company: str
    role: str
    location: Optional[str] = None
    job_url: Optional[str] = None
    salary_range: Optional[str] = None

class ApplicationUpdate(BaseModel):
    company: Optional[str] = None
    role: Optional[str] = None
    location: Optional[str] = None
    status: Optional[str] = None
    job_url: Optional[str] = None
    salary_range: Optional[str] = None

class ApplicationOut(BaseModel):
    id: int
    user_id: int
    company: str
    role: str
    location: Optional[str]
    status: str
    job_url: Optional[str]
    salary_range: Optional[str]
    created_at: datetime
    updated_at: datetime
    class Config:
        from_attributes = True


# ── Job Description ──
class JDCreate(BaseModel):
    raw_text: str

class JDOut(BaseModel):
    id: int
    application_id: int
    raw_text: str
    extracted_keywords: Optional[Any]
    created_at: datetime
    class Config:
        from_attributes = True


# ── Resume ──
class ResumeUpdate(BaseModel):
    current_text: str

class ResumeOut(BaseModel):
    id: int
    user_id: int
    current_text: str
    updated_at: datetime
    class Config:
        from_attributes = True

class ResumeVersionCreate(BaseModel):
    title: str

class ResumeVersionOut(BaseModel):
    id: int
    user_id: int
    title: str
    resume_text: str
    created_at: datetime
    class Config:
        from_attributes = True


# ── AI ──
class AIMatchRequest(BaseModel):
    application_id: int

class AIRewriteRequest(BaseModel):
    application_id: int

class AIInterviewStartRequest(BaseModel):
    role: str
    company: Optional[str] = None
    difficulty: Optional[str] = "medium"
    application_id: Optional[int] = None

class AIInterviewMessageRequest(BaseModel):
    session_id: int
    message: str

class AISkillsPlanRequest(BaseModel):
    application_id: int

class AIOutputOut(BaseModel):
    id: int
    user_id: int
    application_id: Optional[int]
    type: str
    output_json: Any
    model: Optional[str]
    tokens: Optional[int]
    cost: Optional[float]
    created_at: datetime
    class Config:
        from_attributes = True


# ── Interview ──
class InterviewSessionOut(BaseModel):
    id: int
    user_id: int
    role: str
    company: Optional[str]
    difficulty: str
    created_at: datetime
    class Config:
        from_attributes = True

class InterviewMessageOut(BaseModel):
    id: int
    session_id: int
    sender: str
    message: str
    created_at: datetime
    class Config:
        from_attributes = True


# ── Reminders ──
class ReminderCreate(BaseModel):
    remind_at: datetime
    type: str  # "followup" or "interview"

class ReminderUpdate(BaseModel):
    status: Optional[str] = None

class ReminderOut(BaseModel):
    id: int
    application_id: int
    remind_at: datetime
    type: str
    status: str
    created_at: datetime
    class Config:
        from_attributes = True
