<div align="center">

# HireBoard AI

### AI-Powered Hiring Platform for Job Seekers & Recruiters

Track applications on a Kanban board, tailor resumes with AI, practice mock interviews, and manage a full recruiter pipeline — all in one platform. **Built with Gemini AI.** No data leaves your instance.

[Get Started](#-quick-start) · [Features](#-features) · [API Docs](#-api-reference) · [Architecture](#-architecture)

---

`AI-POWERED`  `KANBAN-BOARD`  `RESUME-TAILORING`  `MOCK-INTERVIEWS`  `RECRUITER-ATS`  `CANDIDATE-SCREENING`  `ANALYTICS`  `DARK-MODE`

`NEXT.JS`  `FASTAPI`  `TAILWINDCSS`  `GEMINI-AI`  `SQLALCHEMY`  `RECHARTS`  `JWT-AUTH`  `TYPESCRIPT`

</div>

---
<img width="1864" height="884" alt="image" src="https://github.com/user-attachments/assets/6b6cdb28-32f3-47c9-bef5-5a0a3be5ba45" />

## ✨ Features

### For Job Seekers

| Feature | Description |
|:--------|:------------|
| **Kanban Board** | Drag-and-drop cards across 5 stages — Saved, Applied, Interview, Offer, Rejected |
| **Company Logos** | Auto-fetched via Clearbit on every card |
| **AI Match Score** | Resume vs JD comparison → 0-100 score + missing keywords |
| **AI Bullet Rewriter** | Rewrites resume bullets in STAR format matched to each JD |
| **AI Mock Interviewer** | Practice interviews with AI questions + structured feedback |
| **AI Skills Gap Planner** | Personalized weekly study plan based on skill gaps |
| **Resume Editor** | Master resume with PDF/DOCX upload + version snapshots |
| **Analytics Dashboard** | Weekly trends, response rates, offer rates, AI usage charts |

### For Recruiters

| Feature | Description |
|:--------|:------------|
| **Job Postings** | Create fulltime / internship / freelance / contract listings |
| **AI JD Generator** | Enter role + skills → AI writes the entire job description |
| **Candidate Database** | Manual entry or bulk CSV import |
| **AI Bulk Screening** | Score every candidate against a job posting in one click |
| **6-Stage Pipeline** | New → Screening → Interview → Offer → Hired → Rejected |
| **Candidate Profiles** | Resume, skills, notes, AI scores, application history |
| **Talent Pools** | Save candidates to pools for future roles |
| **Hiring Analytics** | Conversion funnel, time-to-hire, source tracking, apps per listing |

---

## 🚀 Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- [Gemini API Key](https://makersuite.google.com/app/apikey) (free)

### Backend

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env          # then add your GEMINI_API_KEY
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000** — API docs at **http://localhost:8000/docs**

---

## 🏗 Architecture

```
┌────────────────────┐     ┌─────────────────────┐     ┌──────────────────┐
│  Next.js Frontend  │────▶│   FastAPI Backend    │────▶│  SQLite / Postgres│
│  TailwindCSS       │◀────│   SQLAlchemy + JWT   │◀────│                  │
│  Recharts          │     │   Gemini AI          │     │                  │
└────────────────────┘     └─────────────────────┘     └──────────────────┘
```

---

## 📂 Project Structure

<details>
<summary><b>Backend</b> — FastAPI + SQLAlchemy + Gemini AI</summary>

```
backend/
├── app/
│   ├── main.py                  # App entry, CORS, routers
│   ├── config.py                # Environment variables
│   ├── database.py              # SQLAlchemy engine + session
│   ├── models.py                # 14 database models
│   ├── schemas.py               # Pydantic schemas
│   ├── auth.py                  # JWT + bcrypt auth
│   ├── ai_service.py            # 7 Gemini AI functions
│   └── routes/
│       ├── auth_routes.py        # Signup, login, me
│       ├── application_routes.py # Applications CRUD + JD
│       ├── resume_routes.py      # Resume + PDF upload
│       ├── ai_routes.py          # Match, rewrite, interview, plan
│       ├── reminder_routes.py    # Reminders
│       ├── analytics_routes.py   # Personal + recruiter analytics
│       ├── job_posting_routes.py  # Job listings + AI JD gen
│       └── candidate_routes.py   # Candidates, CSV, screening, pools
├── requirements.txt
└── .env.example
```
</details>

<details>
<summary><b>Frontend</b> — Next.js 14 + TypeScript + TailwindCSS</summary>

```
frontend/src/
├── app/
│   ├── login/                    # Auth pages
│   ├── signup/
│   ├── dashboard/                # Kanban board
│   ├── applications/[id]/        # Application detail + AI tools
│   ├── resume/                   # Resume editor + upload
│   ├── interview/                # Mock interview sessions
│   ├── interview/[sessionId]/    # Chat UI
│   ├── plans/                    # Skills gap planner
│   ├── analytics/                # Personal analytics
│   ├── jobs/                     # Job postings (recruiter)
│   ├── jobs/[id]/                # Job pipeline (recruiter)
│   ├── candidates/               # Candidate discovery
│   ├── candidates/[id]/          # Candidate profile
│   └── recruiter-analytics/      # Hiring analytics
├── components/
│   ├── AppShell.tsx              # Auth wrapper + layout
│   ├── Sidebar.tsx               # Navigation
│   ├── ThemeToggle.tsx           # Dark mode
│   └── reactbits/                # Animated UI components
└── lib/
    ├── api.ts                    # API client
    └── utils.ts                  # Helpers + constants
```
</details>

---

## 📡 API Reference

<details>
<summary><b>Auth</b></summary>

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `POST` | `/auth/signup` | Create account |
| `POST` | `/auth/login` | Login → JWT |
| `GET` | `/auth/me` | Current user |
</details>

<details>
<summary><b>Applications</b> — Job Seeker</summary>

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `POST` | `/applications` | Create |
| `GET` | `/applications` | List (search + filter) |
| `GET` | `/applications/:id` | Detail |
| `PATCH` | `/applications/:id` | Update |
| `DELETE` | `/applications/:id` | Delete |
| `POST` | `/applications/:id/jd` | Save JD |
</details>

<details>
<summary><b>Resume</b></summary>

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `GET` | `/resume` | Get current |
| `PUT` | `/resume` | Update text |
| `POST` | `/resume/upload` | Upload PDF/DOCX/TXT |
| `POST` | `/resume/version` | Save snapshot |
| `GET` | `/resume/versions` | List versions |
</details>

<details>
<summary><b>AI</b></summary>

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `POST` | `/ai/match` | Match score |
| `POST` | `/ai/rewrite-bullets` | Bullet rewriting |
| `POST` | `/ai/interview/start` | Start interview |
| `POST` | `/ai/interview/message` | Send answer |
| `POST` | `/ai/skills-plan` | Study plan |
</details>

<details>
<summary><b>Job Postings</b> — Recruiter</summary>

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `POST` | `/jobs` | Create listing |
| `GET` | `/jobs` | List all |
| `GET` | `/jobs/:id` | Detail |
| `PATCH` | `/jobs/:id` | Update |
| `DELETE` | `/jobs/:id` | Delete |
| `POST` | `/jobs/generate-jd` | AI generate JD |
</details>

<details>
<summary><b>Candidates</b> — Recruiter</summary>

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `POST` | `/candidates` | Add candidate |
| `GET` | `/candidates` | Search / filter |
| `GET` | `/candidates/:id` | Profile |
| `POST` | `/candidates/import-csv` | Bulk CSV import |
| `POST` | `/candidates/apply` | Add to pipeline |
| `POST` | `/candidates/screen` | AI bulk screening |
| `PATCH` | `/candidates/application/:id/stage` | Move stage |
| `POST` | `/candidates/:id/notes` | Add note |
</details>

<details>
<summary><b>Analytics</b></summary>

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `GET` | `/analytics/stats` | Personal stats |
| `GET` | `/analytics/recruiter` | Hiring funnel + time-to-hire |
</details>

---

## 🛠 Tech Stack

| Layer | Technology |
|:------|:-----------|
| **Frontend** | Next.js 14, TypeScript, TailwindCSS, Recharts |
| **Backend** | FastAPI, SQLAlchemy, Pydantic, python-jose |
| **AI** | Google Gemini 1.5 Flash + Pro |
| **Database** | SQLite (dev) / PostgreSQL (prod) |
| **Auth** | JWT + bcrypt |
| **File Parsing** | pdfplumber, python-docx |
| **UI Animations** | React Bits (SplitText, BlurText, CountUp, Aurora, SpotlightCard) |

---

## 👤 Built By

**Sakshi Gupta** — [GitHub](https://github.com/sakshigupta372)

---

<div align="center">

MIT License

</div>
