"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import GradientText from "@/components/reactbits/GradientText";
import BlurText from "@/components/reactbits/BlurText";
import SplitText from "@/components/reactbits/SplitText";
import Aurora from "@/components/reactbits/Aurora";
import Logo from "@/components/Logo";

const FEATURES_SEEKER = [
  { title: "Kanban Board", desc: "Drag-and-drop across 5 stages with company logos" },
  { title: "AI Match Score", desc: "Resume vs JD → 0-100 score + missing keywords" },
  { title: "AI Bullet Rewriter", desc: "STAR-format bullets tailored to each job" },
  { title: "Mock Interviewer", desc: "Practice with AI questions + structured feedback" },
  { title: "Skills Gap Planner", desc: "Personalized weekly study plans" },
  { title: "Resume Editor", desc: "PDF/DOCX upload + version snapshots" },
];

const FEATURES_RECRUITER = [
  { title: "Job Postings", desc: "Fulltime, internship, freelance, contract" },
  { title: "AI JD Generator", desc: "Role + skills → full job description" },
  { title: "Bulk Screening", desc: "Score all candidates in one click" },
  { title: "6-Stage Pipeline", desc: "New → Screening → Interview → Offer → Hired" },
  { title: "Candidate Profiles", desc: "Resume, skills, notes, AI scores" },
  { title: "Hiring Analytics", desc: "Funnel, time-to-hire, source tracking" },
];

const TAGS = [
  "AI-POWERED", "KANBAN-BOARD", "RESUME-TAILORING", "MOCK-INTERVIEWS",
  "RECRUITER-ATS", "CANDIDATE-SCREENING", "ANALYTICS", "DARK-MODE",
];

const TECH = [
  "NEXT.JS", "FASTAPI", "TAILWINDCSS", "GEMINI-AI",
  "SQLALCHEMY", "TYPESCRIPT", "JWT-AUTH", "RECHARTS",
];

export default function Home() {
  const router = useRouter();
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("hireboard_token");
    if (token) setLoggedIn(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#06060f] text-white overflow-hidden">
      {/* Aurora BG */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute -top-1/2 -left-1/2 h-[200%] w-[200%] animate-spin" style={{ background: "conic-gradient(from 0deg, transparent, rgba(99,102,241,0.15), transparent, rgba(139,92,246,0.1), transparent, rgba(59,130,246,0.1), transparent)", animationDuration: "20s", filter: "blur(80px)" }} />
      </div>
      {/* Grid overlay */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.03]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />

      {/* Navbar */}
      <nav className="relative z-10 border-b border-white/5">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <Logo size="md" dark />
          <div className="hidden sm:flex items-center gap-6 text-sm text-gray-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#tech" className="hover:text-white transition-colors">Tech</a>
            <a href="#about" className="hover:text-white transition-colors">About</a>
          </div>
          <div className="flex items-center gap-3">
            {loggedIn ? (
              <Link href="/dashboard" className="rounded-xl bg-white px-5 py-2 text-sm font-semibold text-gray-900 transition-all hover:bg-gray-100 hover:shadow-lg">Open Dashboard</Link>
            ) : (
              <>
                <Link href="/login" className="rounded-xl border border-white/10 bg-white/5 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-white/10 hover:border-white/20">Sign In</Link>
                <Link href="/signup" className="rounded-xl bg-white px-5 py-2 text-sm font-semibold text-gray-900 transition-all hover:bg-gray-100 hover:shadow-lg hidden sm:inline-flex">Get Started</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-4xl px-5 pt-20 pb-16 text-center sm:px-8 sm:pt-28 sm:pb-20">
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
          <SplitText text="AI-Powered Hiring" as="span" delay={50} className="block" />
          <span className="block mt-2">
            <GradientText className="text-4xl font-extrabold sm:text-5xl md:text-6xl lg:text-7xl" from="#818cf8" via="#a78bfa" to="#c4b5fd">
              Platform
            </GradientText>
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-gray-400 sm:text-lg sm:mt-8">
          Track applications on a Kanban board, tailor resumes with AI, practice mock interviews, and manage a full recruiter pipeline — all in one platform. <span className="text-white font-medium">Built with Gemini AI.</span>
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center sm:gap-4 sm:mt-10">
          <Link href={loggedIn ? "/dashboard" : "/signup"} className="w-full sm:w-auto rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition-all hover:shadow-xl hover:shadow-brand-500/30 hover:-translate-y-0.5 text-center">
            {loggedIn ? "Open Dashboard" : "Get Started Free"}
          </Link>
          <Link href="/login" className="w-full sm:w-auto rounded-xl border border-white/10 bg-white/5 px-8 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10 hover:border-white/20 text-center">
            {loggedIn ? "View Analytics" : "Sign In"}
          </Link>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto rounded-xl border border-white/10 bg-white/5 px-8 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10 hover:border-white/20 flex items-center justify-center gap-2">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" /></svg>
            GitHub
          </a>
        </div>
      </section>

      {/* Tags strip */}
      <section className="relative z-10 mx-auto max-w-5xl px-5 pb-16 sm:px-8">
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
          {TAGS.map(tag => (
            <span key={tag} className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[10px] font-semibold tracking-widest text-gray-500 uppercase sm:text-xs sm:px-4 sm:py-2">{tag}</span>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-2 sm:gap-3">
          {TECH.map(t => (
            <span key={t} className="rounded-lg border border-brand-500/20 bg-brand-500/[0.05] px-3 py-1.5 text-[10px] font-semibold tracking-widest text-brand-400 uppercase sm:text-xs sm:px-4 sm:py-2">{t}</span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        <div className="mb-12 text-center sm:mb-16">
          <h2 className="text-2xl font-bold sm:text-3xl">
            <GradientText from="#818cf8" via="#a78bfa" to="#c4b5fd">Everything you need</GradientText>
          </h2>
          <p className="mt-3 text-sm text-gray-500 sm:text-base">Two sides. One platform.</p>
        </div>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Seeker */}
          <div>
            <div className="mb-5 flex items-center gap-3 sm:mb-6">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10">
                <svg className="h-4 w-4 text-blue-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
              </div>
              <h3 className="text-lg font-bold text-white sm:text-xl">For Job Seekers</h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              {FEATURES_SEEKER.map(f => (
                <div key={f.title} className="group rounded-xl border border-white/5 bg-white/[0.02] p-4 transition-all duration-300 hover:border-white/10 hover:bg-white/[0.04] sm:p-5">
                  <h4 className="text-sm font-semibold text-white mb-1">{f.title}</h4>
                  <p className="text-xs leading-relaxed text-gray-500 sm:text-sm">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recruiter */}
          <div>
            <div className="mb-5 flex items-center gap-3 sm:mb-6">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/10">
                <svg className="h-4 w-4 text-purple-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
              </div>
              <h3 className="text-lg font-bold text-white sm:text-xl">For Recruiters</h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              {FEATURES_RECRUITER.map(f => (
                <div key={f.title} className="group rounded-xl border border-white/5 bg-white/[0.02] p-4 transition-all duration-300 hover:border-white/10 hover:bg-white/[0.04] sm:p-5">
                  <h4 className="text-sm font-semibold text-white mb-1">{f.title}</h4>
                  <p className="text-xs leading-relaxed text-gray-500 sm:text-sm">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section id="tech" className="relative z-10 border-t border-white/5 py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <h2 className="text-2xl font-bold text-white mb-8 sm:text-3xl sm:mb-10">Built With</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {[
              { name: "Next.js 14", desc: "React framework", color: "border-white/10" },
              { name: "FastAPI", desc: "Python backend", color: "border-emerald-500/20" },
              { name: "Gemini AI", desc: "Google AI models", color: "border-blue-500/20" },
              { name: "TailwindCSS", desc: "Utility-first CSS", color: "border-cyan-500/20" },
              { name: "SQLAlchemy", desc: "Python ORM", color: "border-amber-500/20" },
              { name: "TypeScript", desc: "Type-safe JS", color: "border-blue-400/20" },
              { name: "Recharts", desc: "Chart library", color: "border-purple-500/20" },
              { name: "JWT Auth", desc: "Secure tokens", color: "border-green-500/20" },
            ].map(t => (
              <div key={t.name} className={`rounded-xl border ${t.color} bg-white/[0.02] p-4 text-center transition-all hover:bg-white/[0.04] sm:p-5`}>
                <p className="text-sm font-semibold text-white">{t.name}</p>
                <p className="mt-1 text-xs text-gray-500">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 border-t border-white/5 py-16 sm:py-20">
        <div className="mx-auto max-w-2xl px-5 text-center sm:px-8">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">Ready to start?</h2>
          <p className="mt-3 text-sm text-gray-500 sm:text-base">Free to use. No credit card required.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center sm:gap-4">
            <Link href={loggedIn ? "/dashboard" : "/signup"} className="rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition-all hover:shadow-xl hover:-translate-y-0.5 text-center">
              {loggedIn ? "Go to Dashboard" : "Create Free Account"}
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="about" className="relative z-10 border-t border-white/5 py-8 sm:py-10">
        <div className="mx-auto max-w-6xl px-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-between sm:px-8">
          <Logo size="sm" dark />
          <p className="text-xs text-gray-600">Built by <span className="text-gray-400">Sakshi Gupta</span></p>
          <p className="text-xs text-gray-600">MIT License</p>
        </div>
      </footer>
    </div>
  );
}
