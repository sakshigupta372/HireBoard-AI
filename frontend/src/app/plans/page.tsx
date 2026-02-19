"use client";

import { useEffect, useState } from "react";
import { applications, ai } from "@/lib/api";
import { cn } from "@/lib/utils";
import AppShell from "@/components/AppShell";

export default function PlansPage() {
  const [apps, setApps] = useState<any[]>([]);
  const [selectedApp, setSelectedApp] = useState<number | null>(null);
  const [plan, setPlan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    applications.list().then(setApps).catch(() => {}).finally(() => setLoading(false));
  }, []);

  async function handleGenerate() {
    if (!selectedApp) return;
    setGenerating(true);
    setPlan(null);
    try {
      const res = await ai.skillsPlan(selectedApp);
      setPlan(res);
    } catch {}
    setGenerating(false);
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Skills Gap &amp; Study Plans</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Select an application to generate a personalized study plan</p>
      </div>

      <div className="mb-6 flex items-center gap-3">
        <select
          className="input w-80"
          value={selectedApp ?? ""}
          onChange={(e) => setSelectedApp(Number(e.target.value) || null)}
        >
          <option value="">Select an application...</option>
          {apps.map((a: any) => (
            <option key={a.id} value={a.id}>{a.company} — {a.role}</option>
          ))}
        </select>
        <button onClick={handleGenerate} disabled={!selectedApp || generating} className="btn-primary">
          {generating ? "Generating..." : "Generate Plan"}
        </button>
      </div>

      {loading && (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
        </div>
      )}

      {plan?.error && (
        <div className="card border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/50">
          <p className="text-sm text-red-700 dark:text-red-300">{plan.error}</p>
        </div>
      )}

      {plan && !plan.error && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Skill Gaps */}
          <div className="lg:col-span-1">
            <div className="card">
              <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">Skill Gaps</h2>
              <div className="space-y-2">
                {plan.gaps?.map((g: any, i: number) => (
                  <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm text-gray-900 dark:text-white">{g.skill}</span>
                      <span className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-semibold",
                        g.priority === "high" ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300" :
                        g.priority === "medium" ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300" :
                        "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                      )}>{g.priority}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span>{g.current_level || "none"}</span>
                      <span>&rarr;</span>
                      <span className="font-medium text-brand-700">{g.target_level}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {plan.resources?.length > 0 && (
              <div className="card mt-4">
                <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">Resources</h2>
                <ul className="space-y-1.5 text-sm text-gray-700">
                  {plan.resources.map((r: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-brand-500 flex-shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Weekly Schedule */}
          <div className="lg:col-span-2">
            <div className="card">
              <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                {plan.plan?.duration_weeks}-Week Study Plan
              </h2>
              <div className="space-y-4">
                {plan.plan?.weekly_schedule?.map((week: any, wi: number) => (
                  <div key={wi} className="rounded-xl bg-gray-50 dark:bg-gray-800/50 p-4">
                    <h3 className="mb-3 font-semibold text-gray-900 dark:text-white">
                      Week {week.week}: <span className="text-brand-700">{week.focus}</span>
                    </h3>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {week.daily_tasks?.map((t: any, ti: number) => (
                        <div key={ti} className="flex items-center gap-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-100 text-xs font-bold text-brand-700">
                            {t.day}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-900 dark:text-gray-100 truncate">{t.task}</p>
                            <p className="text-xs text-gray-400">{t.duration_minutes} min</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {!loading && !plan && (
        <div className="card py-16 text-center">
          <p className="text-gray-400 dark:text-gray-500">Select an application and click &quot;Generate Plan&quot; to create your personalized study plan.</p>
        </div>
      )}
    </AppShell>
  );
}
