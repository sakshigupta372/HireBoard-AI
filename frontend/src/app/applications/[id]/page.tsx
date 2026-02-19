"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { applications, jd, ai, reminders } from "@/lib/api";
import { STAGES, formatDate, cn } from "@/lib/utils";
import AppShell from "@/components/AppShell";

export default function ApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const appId = Number(params.id);

  const [app, setApp] = useState<any>(null);
  const [jdText, setJdText] = useState("");
  const [savedJd, setSavedJd] = useState<any>(null);
  const [matchResult, setMatchResult] = useState<any>(null);
  const [rewriteResult, setRewriteResult] = useState<any>(null);
  const [planResult, setPlanResult] = useState<any>(null);
  const [appReminders, setAppReminders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState("");
  const [reminderForm, setReminderForm] = useState({ remind_at: "", type: "followup" });
  const [showReminder, setShowReminder] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [appData, jdData, reminderData] = await Promise.all([
          applications.get(appId),
          jd.get(appId).catch(() => null),
          reminders.list(appId).catch(() => []),
        ]);
        setApp(appData);
        if (jdData) {
          setSavedJd(jdData);
          setJdText(jdData.raw_text);
        }
        setAppReminders(reminderData);
      } catch {
        router.push("/dashboard");
      }
      setLoading(false);
    }
    load();
  }, [appId, router]);

  async function handleSaveJd() {
    try {
      const res = await jd.save(appId, jdText);
      setSavedJd(res);
    } catch {}
  }

  async function handleMatch() {
    setAiLoading("match");
    try {
      const res = await ai.match(appId);
      setMatchResult(res);
    } catch {}
    setAiLoading("");
  }

  async function handleRewrite() {
    setAiLoading("rewrite");
    try {
      const res = await ai.rewriteBullets(appId);
      setRewriteResult(res);
    } catch {}
    setAiLoading("");
  }

  async function handlePlan() {
    setAiLoading("plan");
    try {
      const res = await ai.skillsPlan(appId);
      setPlanResult(res);
    } catch {}
    setAiLoading("");
  }

  async function handleStatusChange(newStatus: string) {
    try {
      const res = await applications.update(appId, { status: newStatus });
      setApp(res);
    } catch {}
  }

  async function handleDelete() {
    if (!confirm("Delete this application?")) return;
    try {
      await applications.delete(appId);
      router.push("/dashboard");
    } catch {}
  }

  async function handleCreateReminder(e: React.FormEvent) {
    e.preventDefault();
    try {
      await reminders.create(appId, reminderForm);
      const data = await reminders.list(appId);
      setAppReminders(data);
      setShowReminder(false);
      setReminderForm({ remind_at: "", type: "followup" });
    } catch {}
  }

  async function handleDoneReminder(id: number) {
    try {
      await reminders.update(id, { status: "done" });
      const data = await reminders.list(appId);
      setAppReminders(data);
    } catch {}
  }

  if (loading) {
    return (
      <AppShell>
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
        </div>
      </AppShell>
    );
  }

  if (!app) return null;

  const currentStage = STAGES.find((s) => s.key === app.status);

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <button onClick={() => router.push("/dashboard")} className="mb-2 text-sm text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 transition-colors">&larr; Back to Dashboard</button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{app.company}</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">{app.role}</p>
          {app.location && <p className="text-sm text-gray-400 dark:text-gray-500">{app.location}</p>}
          {app.salary_range && <p className="text-sm text-gray-500 dark:text-gray-400">Salary: {app.salary_range}</p>}
          <p className="mt-1 text-xs text-gray-400 dark:text-gray-600">Created {formatDate(app.created_at)}</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            className="input w-40"
            value={app.status}
            onChange={(e) => handleStatusChange(e.target.value)}
          >
            {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
          {app.job_url && (
            <a href={app.job_url} target="_blank" rel="noopener noreferrer" className="btn-secondary text-xs">View Job</a>
          )}
          <button onClick={handleDelete} className="btn-danger text-xs">Delete</button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Job Description */}
          <div className="card">
            <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">Job Description</h2>
            <textarea
              className="input min-h-[200px] font-mono text-xs"
              placeholder="Paste the job description here..."
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
            />
            <div className="mt-3 flex gap-2">
              <button onClick={handleSaveJd} disabled={!jdText} className="btn-primary text-xs">Save JD</button>
              <button onClick={handleMatch} disabled={!savedJd || aiLoading === "match"} className="btn-secondary text-xs">
                {aiLoading === "match" ? "Analyzing..." : "Analyze Match"}
              </button>
              <button onClick={handleRewrite} disabled={!savedJd || aiLoading === "rewrite"} className="btn-secondary text-xs">
                {aiLoading === "rewrite" ? "Rewriting..." : "Rewrite Bullets"}
              </button>
              <button onClick={handlePlan} disabled={!savedJd || aiLoading === "plan"} className="btn-secondary text-xs">
                {aiLoading === "plan" ? "Generating..." : "Skills Plan"}
              </button>
            </div>
          </div>

          {/* Reminders */}
          <div className="card">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Reminders</h2>
              <button onClick={() => setShowReminder(!showReminder)} className="text-sm text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 transition-colors">+ Add</button>
            </div>
            {showReminder && (
              <form onSubmit={handleCreateReminder} className="mb-3 flex gap-2">
                <input type="datetime-local" className="input flex-1" value={reminderForm.remind_at} onChange={(e) => setReminderForm({ ...reminderForm, remind_at: e.target.value })} required />
                <select className="input w-32" value={reminderForm.type} onChange={(e) => setReminderForm({ ...reminderForm, type: e.target.value })}>
                  <option value="followup">Follow-up</option>
                  <option value="interview">Interview</option>
                </select>
                <button type="submit" className="btn-primary text-xs">Save</button>
              </form>
            )}
            {appReminders.length === 0 ? (
              <p className="text-sm text-gray-400 dark:text-gray-500">No reminders set.</p>
            ) : (
              <div className="space-y-2">
                {appReminders.map((r: any) => (
                  <div key={r.id} className={cn("flex items-center justify-between rounded-xl border p-3 text-sm", r.status === "done" ? "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/30" : "border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/30")}>
                    <div>
                      <span className="font-medium capitalize">{r.type}</span> &mdash; {formatDate(r.remind_at)}
                    </div>
                    {r.status !== "done" && (
                      <button onClick={() => handleDoneReminder(r.id)} className="text-xs text-green-700 hover:underline">Mark Done</button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column — AI Results */}
        <div className="space-y-6">
          {/* Match Score */}
          {matchResult && !matchResult.error && (
            <div className="card">
              <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">Match Analysis</h2>
              <div className="mb-4 flex items-center gap-4">
                <div className="relative h-20 w-20">
                  <svg className="h-20 w-20 -rotate-90" viewBox="0 0 36 36">
                    <path d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                    <path d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke={matchResult.score >= 70 ? "#22c55e" : matchResult.score >= 40 ? "#eab308" : "#ef4444"} strokeWidth="3" strokeDasharray={`${matchResult.score}, 100`} />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-xl font-bold">{matchResult.score}</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{matchResult.summary}</p>
              </div>
              {matchResult.missing_must_have?.length > 0 && (
                <div className="mb-3">
                  <h3 className="mb-1 text-sm font-semibold text-red-700 dark:text-red-400">Missing Must-Haves</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {matchResult.missing_must_have.map((k: string, i: number) => (
                      <span key={i} className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">{k}</span>
                    ))}
                  </div>
                </div>
              )}
              {matchResult.missing_nice_to_have?.length > 0 && (
                <div className="mb-3">
                  <h3 className="mb-1 text-sm font-semibold text-yellow-700 dark:text-yellow-400">Missing Nice-to-Haves</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {matchResult.missing_nice_to_have.map((k: string, i: number) => (
                      <span key={i} className="rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">{k}</span>
                    ))}
                  </div>
                </div>
              )}
              {matchResult.suggestions?.length > 0 && (
                <div>
                  <h3 className="mb-1 text-sm font-semibold text-brand-700 dark:text-brand-400">Suggestions</h3>
                  <ul className="list-inside list-disc space-y-1 text-sm text-gray-700 dark:text-gray-300">
                    {matchResult.suggestions.map((s: string, i: number) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Rewritten Bullets */}
          {rewriteResult && !rewriteResult.error && (
            <div className="card">
              <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">Rewritten Bullets</h2>
              <div className="space-y-3">
                {rewriteResult.rewritten_bullets?.map((b: string, i: number) => (
                  <div key={i} className="rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/30 p-3">
                    <p className="text-sm text-green-900 dark:text-green-300">{b}</p>
                    {rewriteResult.original_bullets?.[i] && (
                      <p className="mt-1 text-xs text-gray-400 line-through">{rewriteResult.original_bullets[i]}</p>
                    )}
                  </div>
                ))}
              </div>
              {rewriteResult.tips?.length > 0 && (
                <div className="mt-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 p-3">
                  <h3 className="mb-1 text-sm font-semibold text-blue-700 dark:text-blue-400">Tips</h3>
                  <ul className="list-inside list-disc space-y-1 text-sm text-blue-800 dark:text-blue-300">
                    {rewriteResult.tips.map((t: string, i: number) => <li key={i}>{t}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Skills Plan */}
          {planResult && !planResult.error && (
            <div className="card">
              <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">Skills Gap &amp; Study Plan</h2>
              {planResult.gaps?.length > 0 && (
                <div className="mb-4">
                  <h3 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">Top Gaps</h3>
                  <div className="space-y-2">
                    {planResult.gaps.map((g: any, i: number) => (
                      <div key={i} className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-gray-800 p-2.5 text-sm">
                        <span className="font-medium">{g.skill}</span>
                        <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", g.priority === "high" ? "bg-red-100 text-red-800" : g.priority === "medium" ? "bg-yellow-100 text-yellow-800" : "bg-green-100 text-green-800")}>{g.priority}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {planResult.plan?.weekly_schedule?.map((week: any, wi: number) => (
                <div key={wi} className="mb-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 p-3">
                  <h4 className="mb-1 text-sm font-semibold">Week {week.week}: {week.focus}</h4>
                  <div className="space-y-1">
                    {week.daily_tasks?.map((t: any, ti: number) => (
                      <div key={ti} className="flex items-center gap-2 text-xs text-gray-600">
                        <span className="w-8 font-medium text-gray-900 dark:text-gray-100">{t.day}</span>
                        <span className="flex-1">{t.task}</span>
                        <span className="text-gray-400">{t.duration_minutes}m</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* AI Error Display */}
          {(matchResult?.error || rewriteResult?.error || planResult?.error) && (
            <div className="card border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/50">
              <p className="text-sm text-red-700 dark:text-red-300">{matchResult?.error || rewriteResult?.error || planResult?.error}</p>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
