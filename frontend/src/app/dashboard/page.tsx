"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { applications } from "@/lib/api";
import { STAGES, formatDate, cn, companyDomain } from "@/lib/utils";
import AppShell from "@/components/AppShell";
import SplitText from "@/components/reactbits/SplitText";
import CountUp from "@/components/reactbits/CountUp";
import SpotlightCard from "@/components/reactbits/SpotlightCard";

function CompanyLogo({ company }: { company: string }) {
  const [failed, setFailed] = useState(false);
  const domain = companyDomain(company);
  if (failed) {
    return (
      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-100 to-brand-200 dark:from-brand-900 dark:to-brand-800 text-xs font-bold text-brand-700 dark:text-brand-300">
        {company.charAt(0).toUpperCase()}
      </div>
    );
  }
  return (
    <img
      src={`https://logo.clearbit.com/${domain}`}
      alt={company}
      className="h-9 w-9 flex-shrink-0 rounded-lg bg-white object-contain p-0.5 shadow-sm border border-gray-100 dark:border-gray-800"
      onError={() => setFailed(true)}
    />
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [apps, setApps] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [filterStage, setFilterStage] = useState("");
  const [slideOpen, setSlideOpen] = useState(false);
  const [form, setForm] = useState({ company: "", role: "", location: "", job_url: "", salary_range: "" });
  const [loading, setLoading] = useState(true);
  const [dragItem, setDragItem] = useState<any>(null);
  const [dragOverStage, setDragOverStage] = useState<string | null>(null);

  const fetchApps = useCallback(async () => {
    try {
      const data = await applications.list({ search: search || undefined, status: filterStage || undefined });
      setApps(data);
    } catch {}
    setLoading(false);
  }, [search, filterStage]);

  useEffect(() => { fetchApps(); }, [fetchApps]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      await applications.create(form);
      setForm({ company: "", role: "", location: "", job_url: "", salary_range: "" });
      setSlideOpen(false);
      fetchApps();
    } catch {}
  }

  async function handleDrop(newStatus: string) {
    setDragOverStage(null);
    if (!dragItem || dragItem.status === newStatus) return;
    try {
      await applications.update(dragItem.id, { status: newStatus });
      fetchApps();
    } catch {}
    setDragItem(null);
  }

  function getAppsForStage(stageKey: string) {
    return apps.filter((a) => a.status === stageKey);
  }

  const totalApps = apps.length;
  const appliedCount = getAppsForStage("applied").length;
  const interviewCount = getAppsForStage("interview").length;
  const offerCount = getAppsForStage("offer").length;
  const offerRate = totalApps > 0 ? Math.round((offerCount / totalApps) * 100) : 0;

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white"><SplitText text="Dashboard" as="span" delay={40} /></h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Track and manage your applications</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input type="text" placeholder="Search..." className="input w-48 pl-9 sm:w-56" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="input w-36" value={filterStage} onChange={(e) => setFilterStage(e.target.value)}>
            <option value="">All Stages</option>
            {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
          <button onClick={() => setSlideOpen(true)} className="btn-primary whitespace-nowrap">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            New Application
          </button>
        </div>
      </div>

      {/* Analytics Strip */}
      <SpotlightCard className="mb-5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm animate-fade-in" spotlightColor="rgba(99, 102, 241, 0.08)">
        <div className="flex flex-wrap items-center gap-3 px-5 py-3">
          {[
            { label: "Total", value: totalApps, color: "text-gray-900 dark:text-white", suffix: "" },
            { label: "Applied", value: appliedCount, color: "text-blue-600 dark:text-blue-400", suffix: "" },
            { label: "Interview", value: interviewCount, color: "text-amber-600 dark:text-amber-400", suffix: "" },
            { label: "Offers", value: offerCount, color: "text-green-600 dark:text-green-400", suffix: "" },
            { label: "Offer Rate", value: offerRate, color: "text-brand-600 dark:text-brand-400", suffix: "%" },
          ].map((stat, i) => (
            <div key={stat.label} className="flex items-center gap-2">
              {i > 0 && <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />}
              <span className="text-xs text-gray-500 dark:text-gray-400">{stat.label}:</span>
              <CountUp end={stat.value} suffix={stat.suffix} className={cn("text-sm font-bold", stat.color)} duration={1200} />
            </div>
          ))}
        </div>
      </SpotlightCard>

      {/* Slide-Over Panel */}
      {slideOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={() => setSlideOpen(false)} />
          <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md animate-slide-in-right">
            <form onSubmit={handleCreate} className="flex h-full flex-col border-l border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-2xl">
              <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 px-6 py-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">New Application</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Track a new job application</p>
                </div>
                <button type="button" onClick={() => setSlideOpen(false)} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Company *</label>
                  <input className="input" placeholder="e.g. Google" required value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Role *</label>
                  <input className="input" placeholder="e.g. Software Engineer" required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Location</label>
                    <input className="input" placeholder="e.g. Remote" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Salary Range</label>
                    <input className="input" placeholder="e.g. $120-150k" value={form.salary_range} onChange={(e) => setForm({ ...form, salary_range: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Job URL</label>
                  <input className="input" placeholder="https://..." value={form.job_url} onChange={(e) => setForm({ ...form, job_url: e.target.value })} />
                </div>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-800 px-6 py-4 flex justify-end gap-3">
                <button type="button" onClick={() => setSlideOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create Application</button>
              </div>
            </form>
          </div>
        </>
      )}

      {/* Kanban Board */}
      {loading ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map((stage) => (
            <div key={stage.key} className={cn("min-w-[280px] flex-1 rounded-2xl p-3", stage.colBg)}>
              <div className="mb-3 flex items-center gap-2">
                <div className="skeleton h-6 w-20 rounded-full" />
                <div className="skeleton h-5 w-5 rounded-full" />
              </div>
              <div className="space-y-2.5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 border-l-4 border-l-gray-200 dark:border-l-gray-700">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="skeleton h-9 w-9 rounded-lg" />
                      <div className="flex-1">
                        <div className="skeleton h-4 w-24 mb-1.5" />
                        <div className="skeleton h-3 w-32" />
                      </div>
                    </div>
                    <div className="skeleton h-3 w-16 mt-2" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map((stage, si) => (
            <div
              key={stage.key}
              className={cn(
                "min-w-[280px] flex-1 rounded-2xl p-3 transition-all duration-200 animate-fade-in animation-fill-both",
                dragOverStage === stage.key
                  ? "ring-2 ring-brand-400 dark:ring-brand-600 bg-brand-50/60 dark:bg-brand-950/30 shadow-lg shadow-brand-500/10"
                  : stage.colBg
              )}
              style={{ animationDelay: `${si * 80}ms` }}
              onDragOver={(e) => { e.preventDefault(); setDragOverStage(stage.key); }}
              onDragLeave={() => setDragOverStage(null)}
              onDrop={() => handleDrop(stage.key)}
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={cn("inline-block rounded-full px-2.5 py-1 text-xs font-semibold", stage.color)}>{stage.label}</span>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/80 dark:bg-gray-800 text-xs font-bold text-gray-600 dark:text-gray-400 shadow-sm">
                    {getAppsForStage(stage.key).length}
                  </span>
                </div>
              </div>
              <div className="space-y-2.5">
                {getAppsForStage(stage.key).map((app) => (
                  <div
                    key={app.id}
                    draggable
                    onDragStart={(e) => { setDragItem(app); e.currentTarget.style.opacity = "0.4"; }}
                    onDragEnd={(e) => { e.currentTarget.style.opacity = "1"; }}
                    onClick={() => router.push(`/applications/${app.id}`)}
                    className={cn(
                      "group cursor-pointer rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-sm transition-all duration-200",
                      "hover:shadow-lg hover:-translate-y-1 hover:border-brand-200 dark:hover:border-brand-700",
                      "active:scale-[0.97] active:shadow-sm",
                      "border-l-4", stage.border
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <CompanyLogo company={app.company} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 dark:text-white truncate group-hover:text-brand-700 dark:group-hover:text-brand-300 transition-colors">{app.company}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{app.role}</p>
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2 flex-shrink-0">
                            {app.job_url && (
                              <a href={app.job_url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="rounded-md p-1 text-gray-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/30 transition-colors" title="View Job">
                                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                                </svg>
                              </a>
                            )}
                            <svg className="h-3.5 w-3.5 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>
                    {app.location && (
                      <div className="mt-2.5 ml-12 flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500">
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 0115 0z" />
                        </svg>
                        {app.location}
                      </div>
                    )}
                    <div className="mt-2 ml-12 flex items-center justify-between">
                      <p className="text-xs text-gray-400 dark:text-gray-600">{formatDate(app.created_at)}</p>
                      {app.salary_range && (
                        <span className="text-xs font-medium text-green-600 dark:text-green-400">{app.salary_range}</span>
                      )}
                    </div>
                  </div>
                ))}
                {getAppsForStage(stage.key).length === 0 && (
                  <div className={cn(
                    "rounded-xl border-2 border-dashed py-10 text-center text-sm transition-all duration-200",
                    dragOverStage === stage.key
                      ? "border-brand-400 text-brand-500 bg-brand-50/50 dark:border-brand-600 dark:text-brand-400 dark:bg-brand-950/20 scale-[1.02]"
                      : "border-gray-200 text-gray-400 dark:border-gray-800 dark:text-gray-600"
                  )}>
                    <svg className="mx-auto h-8 w-8 mb-2 opacity-40" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                    </svg>
                    Drop here
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
