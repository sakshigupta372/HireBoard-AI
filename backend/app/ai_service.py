import hashlib
import json
import re
from typing import Optional
import google.generativeai as genai
from sqlalchemy.orm import Session
from app.config import GEMINI_API_KEY
from app.models import AIOutput, JobDescription, Resume, InterviewSession, InterviewMessage

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

MODEL = "gemini-1.5-flash"
MODEL_ADVANCED = "gemini-1.5-pro"


def _hash_inputs(*args: str) -> str:
    combined = "||".join(args)
    return hashlib.sha256(combined.encode()).hexdigest()


def _extract_json(text: str) -> dict:
    """Extract JSON from Gemini response, handling markdown code fences."""
    text = text.strip()
    match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    if match:
        text = match.group(1).strip()
    return json.loads(text)


def _call_gemini(system_prompt: str, user_prompt: str, model: str = MODEL, json_mode: bool = True):
    if not GEMINI_API_KEY:
        return {
            "error": "Gemini API key not configured. Set GEMINI_API_KEY in your .env file.",
            "_mock": True,
        }

    gemini_model = genai.GenerativeModel(
        model_name=model,
        system_instruction=system_prompt,
        generation_config=genai.GenerationConfig(
            temperature=0.4,
            response_mime_type="application/json" if json_mode else "text/plain",
        ),
    )

    response = gemini_model.generate_content(user_prompt)
    content = response.text

    if json_mode:
        result = _extract_json(content)
    else:
        result = content

    token_count = 0
    prompt_tokens = 0
    completion_tokens = 0
    if hasattr(response, "usage_metadata") and response.usage_metadata:
        prompt_tokens = getattr(response.usage_metadata, "prompt_token_count", 0)
        completion_tokens = getattr(response.usage_metadata, "candidates_token_count", 0)
        token_count = prompt_tokens + completion_tokens

    meta = {
        "model": model,
        "tokens": token_count,
        "prompt_tokens": prompt_tokens,
        "completion_tokens": completion_tokens,
    }
    return result, meta


def _get_cached(db: Session, input_hash: str, output_type: str) -> Optional[dict]:
    cached = (
        db.query(AIOutput)
        .filter(AIOutput.input_hash == input_hash, AIOutput.type == output_type)
        .order_by(AIOutput.created_at.desc())
        .first()
    )
    if cached:
        return cached.output_json
    return None


def _store_output(db: Session, user_id: int, application_id: Optional[int], output_type: str,
                  input_hash: str, output_json: dict, meta: dict):
    cost_per_1k = 0.000075 if meta.get("model") == MODEL else 0.00125
    tokens = meta.get("tokens", 0)
    cost = (tokens / 1000) * cost_per_1k

    record = AIOutput(
        user_id=user_id,
        application_id=application_id,
        type=output_type,
        input_hash=input_hash,
        output_json=output_json,
        model=meta.get("model"),
        tokens=tokens,
        cost=round(cost, 6),
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


# ── Match Score ──

def analyze_match(db: Session, user_id: int, application_id: int) -> dict:
    jd = db.query(JobDescription).filter(JobDescription.application_id == application_id).first()
    resume = db.query(Resume).filter(Resume.user_id == user_id).first()

    if not jd:
        return {"error": "No job description found for this application."}
    if not resume or not resume.current_text:
        return {"error": "No resume text found. Please add your resume first."}

    input_hash = _hash_inputs(jd.raw_text, resume.current_text, "match")

    cached = _get_cached(db, input_hash, "match")
    if cached:
        return cached

    system_prompt = """You are an expert career advisor. Compare the job description and resume.
Return ONLY valid JSON with this exact structure:
{
  "score": <number 0-100>,
  "missing_must_have": ["keyword1", "keyword2"],
  "missing_nice_to_have": ["keyword1", "keyword2"],
  "suggestions": ["suggestion1", "suggestion2", "suggestion3", "suggestion4", "suggestion5"],
  "summary": "A brief 2-sentence summary of the match."
}"""

    user_prompt = f"""JOB DESCRIPTION:
{jd.raw_text}

RESUME:
{resume.current_text}"""

    result, meta = _call_gemini(system_prompt, user_prompt, model=MODEL)
    if isinstance(result, dict) and result.get("_mock"):
        return result

    _store_output(db, user_id, application_id, "match", input_hash, result, meta)
    return result


# ── Bullet Rewriting ──

def rewrite_bullets(db: Session, user_id: int, application_id: int) -> dict:
    jd = db.query(JobDescription).filter(JobDescription.application_id == application_id).first()
    resume = db.query(Resume).filter(Resume.user_id == user_id).first()

    if not jd:
        return {"error": "No job description found for this application."}
    if not resume or not resume.current_text:
        return {"error": "No resume text found. Please add your resume first."}

    input_hash = _hash_inputs(jd.raw_text, resume.current_text, "rewrite")

    cached = _get_cached(db, input_hash, "rewrite")
    if cached:
        return cached

    system_prompt = """You are an expert resume writer. Rewrite the resume bullet points to better match the job description.
Use STAR format (Situation, Task, Action, Result). Keep them truthful — use placeholders like "~X%" if no real number is available.
Return ONLY valid JSON:
{
  "original_bullets": ["bullet1", "bullet2", ...],
  "rewritten_bullets": ["rewritten1", "rewritten2", ...],
  "tips": ["tip1", "tip2"]
}
Return 3-5 of the most impactful bullets."""

    user_prompt = f"""JOB DESCRIPTION:
{jd.raw_text}

RESUME:
{resume.current_text}"""

    result, meta = _call_gemini(system_prompt, user_prompt, model=MODEL)
    if isinstance(result, dict) and result.get("_mock"):
        return result

    _store_output(db, user_id, application_id, "rewrite", input_hash, result, meta)
    return result


# ── Interview ──

def start_interview(db: Session, user_id: int, role: str, company: Optional[str],
                    difficulty: str, application_id: Optional[int]) -> dict:
    session = InterviewSession(
        user_id=user_id, role=role, company=company or "", difficulty=difficulty
    )
    db.add(session)
    db.commit()
    db.refresh(session)

    jd_text = ""
    resume_text = ""
    if application_id:
        jd = db.query(JobDescription).filter(JobDescription.application_id == application_id).first()
        if jd:
            jd_text = jd.raw_text
    resume = db.query(Resume).filter(Resume.user_id == user_id).first()
    if resume:
        resume_text = resume.current_text

    system_prompt = f"""You are a {difficulty}-level technical interviewer for the role of {role}{f' at {company}' if company else ''}.
Generate the first interview question. If a job description and resume are provided, tailor the question.
Return ONLY valid JSON:
{{
  "question": "Your interview question here",
  "question_type": "behavioral|technical|situational",
  "tip": "A brief tip for answering this type of question"
}}"""

    user_prompt = ""
    if jd_text:
        user_prompt += f"JOB DESCRIPTION:\n{jd_text}\n\n"
    if resume_text:
        user_prompt += f"RESUME:\n{resume_text}\n\n"
    if not user_prompt:
        user_prompt = f"Generate an interview question for a {role} role."

    result, meta = _call_gemini(system_prompt, user_prompt, model=MODEL)
    if isinstance(result, dict) and result.get("_mock"):
        return {"session_id": session.id, **result}

    ai_msg = InterviewMessage(
        session_id=session.id, sender="ai",
        message=json.dumps(result) if isinstance(result, dict) else result,
    )
    db.add(ai_msg)
    db.commit()

    return {"session_id": session.id, **result}


def send_interview_message(db: Session, user_id: int, session_id: int, user_message: str) -> dict:
    session = db.query(InterviewSession).filter(
        InterviewSession.id == session_id, InterviewSession.user_id == user_id
    ).first()
    if not session:
        return {"error": "Interview session not found."}

    user_msg = InterviewMessage(session_id=session_id, sender="user", message=user_message)
    db.add(user_msg)
    db.commit()

    messages = db.query(InterviewMessage).filter(
        InterviewMessage.session_id == session_id
    ).order_by(InterviewMessage.created_at).all()

    transcript = "\n".join([f"{'Interviewer' if m.sender == 'ai' else 'Candidate'}: {m.message}" for m in messages])

    system_prompt = f"""You are a {session.difficulty}-level interviewer for {session.role}{f' at {session.company}' if session.company else ''}.
Review the candidate's latest answer. Provide feedback and the next question.
Return ONLY valid JSON:
{{
  "feedback": {{
    "clarity": <1-10>,
    "structure": <1-10>,
    "impact": <1-10>,
    "comments": "Detailed feedback on the answer"
  }},
  "next_question": "Your next interview question",
  "question_type": "behavioral|technical|situational"
}}"""

    result, meta = _call_gemini(system_prompt, f"TRANSCRIPT:\n{transcript}", model=MODEL)
    if isinstance(result, dict) and result.get("_mock"):
        return result

    ai_msg = InterviewMessage(
        session_id=session_id, sender="ai",
        message=json.dumps(result) if isinstance(result, dict) else result,
    )
    db.add(ai_msg)
    db.commit()

    return result


# ── Skills Gap Plan ──

def generate_skills_plan(db: Session, user_id: int, application_id: int) -> dict:
    jd = db.query(JobDescription).filter(JobDescription.application_id == application_id).first()
    resume = db.query(Resume).filter(Resume.user_id == user_id).first()

    if not jd:
        return {"error": "No job description found for this application."}
    if not resume or not resume.current_text:
        return {"error": "No resume text found. Please add your resume first."}

    input_hash = _hash_inputs(jd.raw_text, resume.current_text, "plan")

    cached = _get_cached(db, input_hash, "plan")
    if cached:
        return cached

    system_prompt = """You are an expert career coach. Analyze the gap between the resume and job description.
Produce a concrete study plan. Return ONLY valid JSON:
{
  "gaps": [
    {"skill": "skill name", "priority": "high|medium|low", "current_level": "none|beginner|intermediate", "target_level": "intermediate|advanced"}
  ],
  "plan": {
    "duration_weeks": 2 or 4,
    "weekly_schedule": [
      {
        "week": 1,
        "focus": "Main focus area",
        "daily_tasks": [
          {"day": "Mon", "task": "description", "duration_minutes": 30},
          {"day": "Tue", "task": "description", "duration_minutes": 45}
        ]
      }
    ]
  },
  "resources": ["resource1", "resource2", "resource3"]
}
Limit to top 5 gaps. Daily tasks should be 30-60 minutes."""

    user_prompt = f"""JOB DESCRIPTION:
{jd.raw_text}

RESUME:
{resume.current_text}"""

    result, meta = _call_gemini(system_prompt, user_prompt, model=MODEL_ADVANCED)
    if isinstance(result, dict) and result.get("_mock"):
        return result

    _store_output(db, user_id, application_id, "plan", input_hash, result, meta)
    return result


# ── Recruiter AI Functions ──

def generate_jd(title: str, skills: list, job_type: str = "fulltime", company: str = ""):
    """AI generates a full job description from role + skills."""
    system_prompt = """You are an expert recruiter and HR writer. Generate a professional, compelling job description.
Return ONLY valid JSON:
{
  "description": "Full job description text with sections: About the Role, Responsibilities, Requirements, Nice to Have, Benefits",
  "requirements": "Bullet-pointed list of requirements",
  "suggested_skills": ["skill1", "skill2", ...]
}
Make it engaging and professional. Use industry-standard formatting."""

    skills_str = ", ".join(skills) if skills else "not specified"
    user_prompt = f"""Generate a job description for:
Role: {title}
Company: {company or 'a tech company'}
Type: {job_type}
Key Skills: {skills_str}"""

    result, meta = _call_gemini(system_prompt, user_prompt)
    if isinstance(result, dict) and result.get("_mock"):
        return result
    return result


def screen_candidate(candidate, job_posting):
    """AI scores a candidate against a job posting."""
    system_prompt = """You are an expert recruiter screening candidates. Score how well this candidate matches the job.
Return ONLY valid JSON:
{
  "score": 0-100,
  "summary": "3 bullet point summary of the candidate's fit",
  "strengths": ["strength1", "strength2"],
  "gaps": ["gap1", "gap2"],
  "recommendation": "strong_yes|yes|maybe|no"
}
Be objective and data-driven."""

    candidate_info = f"""Name: {candidate.name}
Skills: {', '.join(candidate.skills) if candidate.skills else 'Not specified'}
Experience: {candidate.experience_years} years
College: {candidate.college or 'Not specified'}
Degree: {candidate.degree or 'Not specified'}
GPA: {candidate.gpa or 'Not specified'}
Resume: {(candidate.resume_text or '')[:2000]}"""

    job_info = f"""Title: {job_posting.title}
Company: {job_posting.company}
Description: {(job_posting.description or '')[:2000]}
Requirements: {job_posting.requirements or 'Not specified'}
Skills needed: {', '.join(job_posting.skills) if job_posting.skills else 'Not specified'}"""

    user_prompt = f"""CANDIDATE:
{candidate_info}

JOB POSTING:
{job_info}"""

    result, meta = _call_gemini(system_prompt, user_prompt)
    if isinstance(result, dict) and result.get("_mock"):
        return result
    return result


def summarize_candidate(candidate):
    """AI summarizes a candidate in 3 bullet points."""
    system_prompt = """Summarize this candidate in exactly 3 concise bullet points highlighting their key strengths.
Return ONLY valid JSON: {"bullets": ["bullet1", "bullet2", "bullet3"]}"""

    user_prompt = f"""Name: {candidate.name}
Skills: {', '.join(candidate.skills) if candidate.skills else 'None'}
Experience: {candidate.experience_years} years
College: {candidate.college or 'Unknown'}
Resume: {(candidate.resume_text or 'No resume')[:1500]}"""

    result, meta = _call_gemini(system_prompt, user_prompt)
    if isinstance(result, dict) and result.get("_mock"):
        return result
    return result
