from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from datetime import datetime, timedelta
from app.database import get_db
from app.models import User, Application, AIOutput, JobPosting, CandidateApplication, Candidate
from app.auth import get_current_user

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/stats")
def get_stats(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    apps = db.query(Application).filter(Application.user_id == user.id).all()

    total = len(apps)
    by_status = {}
    for a in apps:
        by_status[a.status] = by_status.get(a.status, 0) + 1

    # Applications per week (last 8 weeks)
    eight_weeks_ago = datetime.utcnow() - timedelta(weeks=8)
    weekly = {}
    for a in apps:
        if a.created_at >= eight_weeks_ago:
            week_start = a.created_at - timedelta(days=a.created_at.weekday())
            week_key = week_start.strftime("%b %d")
            weekly[week_key] = weekly.get(week_key, 0) + 1

    # Response rate: apps that moved past "saved"
    responded = sum(1 for a in apps if a.status not in ("saved",))
    response_rate = round((responded / total * 100) if total > 0 else 0, 1)

    # Interview rate
    interviewed = sum(1 for a in apps if a.status in ("interview", "offer"))
    interview_rate = round((interviewed / total * 100) if total > 0 else 0, 1)

    # Offer rate
    offers = sum(1 for a in apps if a.status == "offer")
    offer_rate = round((offers / total * 100) if total > 0 else 0, 1)

    # Top companies
    company_counts = {}
    for a in apps:
        company_counts[a.company] = company_counts.get(a.company, 0) + 1
    top_companies = sorted(company_counts.items(), key=lambda x: -x[1])[:5]

    # AI usage stats
    ai_outputs = db.query(AIOutput).filter(AIOutput.user_id == user.id).all()
    ai_calls = len(ai_outputs)
    total_tokens = sum(a.tokens or 0 for a in ai_outputs)
    total_cost = round(sum(a.cost or 0 for a in ai_outputs), 4)

    # Recent activity (last 10 updated apps)
    recent = sorted(apps, key=lambda a: a.updated_at, reverse=True)[:10]
    recent_activity = [
        {
            "id": a.id,
            "company": a.company,
            "role": a.role,
            "status": a.status,
            "updated_at": a.updated_at.isoformat(),
        }
        for a in recent
    ]

    return {
        "total_applications": total,
        "by_status": by_status,
        "weekly_applications": [{"week": k, "count": v} for k, v in weekly.items()],
        "response_rate": response_rate,
        "interview_rate": interview_rate,
        "offer_rate": offer_rate,
        "top_companies": [{"company": c, "count": n} for c, n in top_companies],
        "ai_usage": {
            "total_calls": ai_calls,
            "total_tokens": total_tokens,
            "total_cost": total_cost,
        },
        "recent_activity": recent_activity,
    }


@router.get("/recruiter")
def get_recruiter_stats(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    """Recruiter analytics: funnel, time-to-hire, apps per listing, source tracking."""
    jobs = db.query(JobPosting).filter(JobPosting.user_id == user.id).all()
    candidates = db.query(Candidate).filter(Candidate.user_id == user.id).all()
    all_apps = db.query(CandidateApplication).join(JobPosting).filter(JobPosting.user_id == user.id).all()

    # Conversion funnel
    stages = ["new", "screening", "interview", "offer", "hired", "rejected"]
    funnel = {s: 0 for s in stages}
    for a in all_apps:
        if a.stage in funnel:
            funnel[a.stage] += 1

    # Applications per listing
    apps_per_listing = []
    for job in jobs:
        count = sum(1 for a in all_apps if a.job_posting_id == job.id)
        apps_per_listing.append({
            "id": job.id,
            "title": job.title,
            "company": job.company,
            "status": job.status,
            "applicants": count,
            "created_at": job.created_at.isoformat() if job.created_at else None,
        })
    apps_per_listing.sort(key=lambda x: x["applicants"], reverse=True)

    # Time to hire (average days from applied_at to hired stage)
    hired_apps = [a for a in all_apps if a.stage == "hired" and a.applied_at and a.updated_at]
    avg_time_to_hire = None
    if hired_apps:
        total_days = sum((a.updated_at - a.applied_at).days for a in hired_apps)
        avg_time_to_hire = round(total_days / len(hired_apps), 1)

    # Average time in each stage
    stage_times = {}
    for stage in ["screening", "interview", "offer"]:
        stage_apps = [a for a in all_apps if a.stage == stage and a.applied_at and a.updated_at]
        if stage_apps:
            avg = sum((a.updated_at - a.applied_at).days for a in stage_apps) / len(stage_apps)
            stage_times[stage] = round(avg, 1)

    # Source of candidates
    source_counts = {}
    for c in candidates:
        src = c.source or "manual"
        source_counts[src] = source_counts.get(src, 0) + 1

    # Weekly candidate applications (last 8 weeks)
    eight_weeks_ago = datetime.utcnow() - timedelta(weeks=8)
    weekly_apps = {}
    for a in all_apps:
        if a.applied_at and a.applied_at >= eight_weeks_ago:
            week_start = a.applied_at - timedelta(days=a.applied_at.weekday())
            week_key = week_start.strftime("%b %d")
            weekly_apps[week_key] = weekly_apps.get(week_key, 0) + 1

    # Top performing listings (by hire rate)
    top_listings = []
    for job in jobs:
        job_apps = [a for a in all_apps if a.job_posting_id == job.id]
        total_job = len(job_apps)
        hired_job = sum(1 for a in job_apps if a.stage == "hired")
        if total_job > 0:
            top_listings.append({
                "title": job.title,
                "total": total_job,
                "hired": hired_job,
                "rate": round(hired_job / total_job * 100, 1),
            })
    top_listings.sort(key=lambda x: x["rate"], reverse=True)

    return {
        "total_jobs": len(jobs),
        "active_jobs": sum(1 for j in jobs if j.status == "active"),
        "total_candidates": len(candidates),
        "total_applications": len(all_apps),
        "funnel": funnel,
        "apps_per_listing": apps_per_listing[:10],
        "avg_time_to_hire": avg_time_to_hire,
        "stage_times": stage_times,
        "candidate_sources": [{"source": k, "count": v} for k, v in source_counts.items()],
        "weekly_applications": [{"week": k, "count": v} for k, v in weekly_apps.items()],
        "top_listings": top_listings[:5],
    }
