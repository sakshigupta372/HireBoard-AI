from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routes import auth_routes, application_routes, resume_routes, ai_routes, reminder_routes, analytics_routes, job_posting_routes, candidate_routes

# Create all tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(title="HireBoard AI", version="1.0.0", description="AI-powered job application tracker")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router)
app.include_router(application_routes.router)
app.include_router(resume_routes.router)
app.include_router(ai_routes.router)
app.include_router(reminder_routes.router)
app.include_router(analytics_routes.router)
app.include_router(job_posting_routes.router)
app.include_router(candidate_routes.router)


@app.get("/")
def root():
    return {"message": "HireBoard AI API is running", "docs": "/docs"}
