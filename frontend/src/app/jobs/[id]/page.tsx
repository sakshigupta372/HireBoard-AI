"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { jobs, candidates } from "@/lib/api";
import { formatDate, cn } from "@/lib/utils";
import AppShell from "@/components/AppShell";

const PIPELINE_STAGES = [
  { key: "new", label: "New", color: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300" },
  { key: "screening", label: "Screening", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300" },
  { key: "interview", label: "Interview", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300" },
  { key: "offer", label: "Offer", color: "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300" },
  { key: "hired", label: "Hired", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300" },
  { key: "rejected", label: "Rejected", color: "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300" },
];

export default function JobDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [job, setJob] = useState<any>(null);
  const [applicants, setApplicants] = useState<any[]>([]);
  const [allCandidates, setAllCandidates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [screening, setScreening] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [j, cands] = await Promise.all([jobs.get(Number(id)), candidates.list()]);
        setJob(j);
        setAllCandidates(cands);
        // Load applicants for this job
        const apps: any[] = [];
        for (const c of cands) {
          const full = await candidates.get(c.id);
          const app = full.applications?.find((a: any) => a.job_posting_id === Number(id));
          if (app) apps.push({ ...c, application: app });
        }
        setApplicants(apps);
      } catch {}
      setLoading(false);
    }
    load();
  }, [id]);

  async function handleAddCandidate(candidateId: number) {
    try {
      await candidates.apply(candidateId, Number(id));
      setShowAdd(false);
      // Reload
      const cands = await candidates.list();
      const apps: any[] = [];
      for (const c of cands) {
        const full = await candidates.get(c.id);
        const app = full.applications?.find((a: any) => a.job_posting_id === Number(id));
        if (app) apps.push({ ...c, application: app });
      }
      setApplicants(apps);
    } catch {}
  }

  async function handleStageChange(appId: number, stage: string) {
    await candidates.updateStage(appId, stage);
    setApplicants(prev => prev.map(a => a.application.id === appId ? { ...a, application: { ...a.application, stage } } : a));
  }

  async function handleBulkScreen() {
    if (applicants.length === 0) return;
    setScreening(true);
    try {
      const ids = applicants.map(a => a.id);
      const results = await candidates.screen(Number(id), ids);
      // Reload applicants
      const cands = await candidates.list();
      const apps: any[] = [];
      for (const c of cands) {
        const full = await candidates.get(c.id);
        const app = full.applications?.find((a: any) => a.job_posting_id === Number(id));
        if (app) apps.push({ ...c, application: app });
      }
      setApplicants(apps);
    } catch {}
    setScreening(false);
  }

  async function handleToggleStatus() {
    if (!job) return;
    const newStatus = job.status === "active" ? "paused" : "active";
    await jobs.update(job.id, { status: newStatus });
    setJob({ ...job, status: newStatus });
  }

  function getApplicantsForStage(stage: string) {
    return applicants.filter(a => a.application?.stage === stage);
  }

  const availableCandidates = allCandidates.filter(c => !applicants.some(a => a.id === c.id));

  if (loading) return <AppShell><div className="flex justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" /></div></AppShell>;
  if (!job) return <AppShell><div className="card py-16 text-center"><p className="text-gray-400">Job not found.</p></div></AppShell>;

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 animate-fade-in">
        <button onClick={() => router.push("/jobs")} className="mb-2 text-sm text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 transition-colors">&larr; Back to Jobs</button>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{job.title}</h1>
            <p className="text-gray-500 dark:text-gray-400">{job.company} &middot; {job.job_type} &middot; {job.remote}</p>
            {job.location && <p className="text-sm text-gray-400 dark:text-gray-500">{job.location}</p>}
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <span className={cn("rounded-full px-3 py-1 text-xs font-semibold", job.status === "active" ? "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300" : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300")}>{job.status}</span>
            <button onClick={handleToggleStatus} className="btn-secondary text-xs">{job.status === "active" ? "Pause" : "Activate"}</button>
            <button onClick={handleBulkScreen} disabled={screening || applicants.length === 0} className="btn-primary text-xs">
              {screening ? "Screening..." : "AI Screen All"}
            </button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {(job.skills || []).map((s: string) => (
            <span key={s} className="rounded-full bg-brand-50 dark:bg-brand-950/30 px-2.5 py-0.5 text-xs font-medium text-brand-700 dark:text-brand-300">{s}</span>
          ))}
        </div>
      </div>

      {/* Stats Strip */}
      <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-5 py-3 shadow-sm">
        <div className="flex items-center gap-2"><span className="text-xs text-gray-500">Applicants:</span><span className="text-sm font-bold text-gray-900 dark:text-white">{applicants.length}</span></div>
        <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />
        <div className="flex items-center gap-2"><span className="text-xs text-gray-500">Interviews:</span><span className="text-sm font-bold text-amber-600 dark:text-amber-400">{getApplicantsForStage("interview").length}</span></div>
        <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />
        <div className="flex items-center gap-2"><span className="text-xs text-gray-500">Offers:</span><span className="text-sm font-bold text-green-600 dark:text-green-400">{getApplicantsForStage("offer").length + getApplicantsForStage("hired").length}</span></div>
        <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />
        <div className="flex items-center gap-2"><span className="text-xs text-gray-500">Views:</span><span className="text-sm font-bold text-gray-600 dark:text-gray-300">{job.views}</span></div>
        <div className="ml-auto"><button onClick={() => setShowAdd(true)} className="btn-secondary text-xs">+ Add Candidate</button></div>
      </div>

      {/* Add Candidate Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setShowAdd(false)}>
          <div onClick={e => e.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-2xl animate-scale-in max-h-[70vh] overflow-y-auto">
            <h2 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">Add Candidate to Pipeline</h2>
            {availableCandidates.length === 0 ? (
              <p className="text-sm text-gray-400 dark:text-gray-500">No candidates available. Add candidates first.</p>
            ) : (
              <div className="space-y-2">
                {availableCandidates.map(c => (
                  <div key={c.id} onClick={() => handleAddCandidate(c.id)} className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-gray-800 p-3 cursor-pointer hover:bg-brand-50 dark:hover:bg-brand-950/30 hover:border-brand-300 dark:hover:border-brand-700 transition-colors">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{c.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{(c.skills || []).slice(0, 3).join(", ")}</p>
                    </div>
                    <span className="text-xs text-brand-600 dark:text-brand-400">Add</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pipeline Kanban */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {PIPELINE_STAGES.map(stage => (
          <div key={stage.key} className="min-w-[240px] flex-1 rounded-2xl bg-gray-50/70 dark:bg-gray-900/30 p-3">
            <div className="mb-3 flex items-center gap-2">
              <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", stage.color)}>{stage.label}</span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/80 dark:bg-gray-800 text-xs font-bold text-gray-600 dark:text-gray-400 shadow-sm">{getApplicantsForStage(stage.key).length}</span>
            </div>
            <div className="space-y-2">
              {getApplicantsForStage(stage.key).map(app => (
                <div key={app.id} className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-3 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-start justify-between mb-2">
                    <div className="cursor-pointer" onClick={() => router.push(`/candidates/${app.id}`)}>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white hover:text-brand-600 dark:hover:text-brand-400 transition-colors">{app.name}</p>
                      {app.college && <p className="text-xs text-gray-400">{app.college}</p>}
                    </div>
                    {app.application.ai_score != null && (
                      <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", app.application.ai_score >= 70 ? "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300" : app.application.ai_score >= 40 ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300" : "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300")}>{app.application.ai_score}</span>
                    )}
                  </div>
                  {app.application.ai_summary && <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-2">{app.application.ai_summary}</p>}
                  <div className="flex flex-wrap gap-1 mb-2">{(app.skills || []).slice(0, 3).map((s: string) => <span key={s} className="rounded bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 text-[10px] text-gray-600 dark:text-gray-400">{s}</span>)}</div>
                  <select className="input text-xs py-1" value={app.application.stage} onChange={e => handleStageChange(app.application.id, e.target.value)}>
                    {PIPELINE_STAGES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
