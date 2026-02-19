"use client";

import { useEffect, useState } from "react";
import { candidates } from "@/lib/api";
import { cn } from "@/lib/utils";
import AppShell from "@/components/AppShell";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, FunnelChart, Funnel, LabelList,
} from "recharts";

const FUNNEL_COLORS = ["#94a3b8", "#3b82f6", "#f59e0b", "#22c55e", "#10b981", "#ef4444"];

export default function RecruiterAnalyticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    candidates.recruiterStats().then(setStats).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <AppShell><div className="flex justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" /></div></AppShell>;
  if (!stats) return <AppShell><div className="card py-16 text-center"><p className="text-gray-400 dark:text-gray-500">Could not load analytics.</p></div></AppShell>;

  const funnelData = [
    { name: "New", value: stats.funnel?.new || 0, fill: "#94a3b8" },
    { name: "Screening", value: stats.funnel?.screening || 0, fill: "#3b82f6" },
    { name: "Interview", value: stats.funnel?.interview || 0, fill: "#f59e0b" },
    { name: "Offer", value: stats.funnel?.offer || 0, fill: "#22c55e" },
    { name: "Hired", value: stats.funnel?.hired || 0, fill: "#10b981" },
  ];

  const sourceData = (stats.candidate_sources || []).map((s: any, i: number) => ({
    name: s.source === "csv_import" ? "CSV Import" : s.source === "manual" ? "Manual" : s.source,
    value: s.count,
    color: ["#6366f1", "#3b82f6", "#22c55e", "#f59e0b"][i % 4],
  }));

  const statCards = [
    { label: "Active Jobs", value: stats.active_jobs, color: "from-brand-500 to-brand-600", icon: "M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0" },
    { label: "Total Candidates", value: stats.total_candidates, color: "from-blue-500 to-blue-600", icon: "M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" },
    { label: "Applications", value: stats.total_applications, color: "from-amber-500 to-amber-600", icon: "M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" },
    { label: "Avg Time to Hire", value: stats.avg_time_to_hire != null ? `${stats.avg_time_to_hire}d` : "—", color: "from-green-500 to-green-600", icon: "M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" },
  ];

  return (
    <AppShell>
      <div className="mb-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Recruiter Analytics</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Hiring pipeline performance & insights</p>
      </div>

      {/* Stat Cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, i) => (
          <div key={card.label} className="card animate-fade-in animation-fill-both" style={{ animationDelay: `${i * 100}ms` }}>
            <div className="flex items-center gap-4">
              <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg", card.color)}>
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d={card.icon} /></svg>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{card.value}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{card.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Conversion Funnel */}
        <div className="card animate-fade-in-up animation-fill-both" style={{ animationDelay: "200ms" }}>
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Hiring Funnel</h2>
          {funnelData.some(d => d.value > 0) ? (
            <div className="space-y-3">
              {funnelData.map((stage, i) => {
                const maxVal = Math.max(...funnelData.map(d => d.value), 1);
                const pct = (stage.value / maxVal) * 100;
                return (
                  <div key={stage.name} className="flex items-center gap-3">
                    <span className="w-20 text-sm font-medium text-gray-700 dark:text-gray-300">{stage.name}</span>
                    <div className="flex-1 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden">
                      <div className="h-full rounded-lg flex items-center px-3 transition-all duration-700" style={{ width: `${Math.max(pct, 5)}%`, backgroundColor: stage.fill }}>
                        <span className="text-xs font-bold text-white">{stage.value}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex h-48 items-center justify-center text-sm text-gray-400">No pipeline data yet.</div>
          )}
        </div>

        {/* Applications per Listing */}
        <div className="card animate-fade-in-up animation-fill-both" style={{ animationDelay: "300ms" }}>
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Applications per Listing</h2>
          {stats.apps_per_listing?.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stats.apps_per_listing.slice(0, 8)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:opacity-20" />
                <XAxis type="number" tick={{ fontSize: 12 }} stroke="#9ca3af" allowDecimals={false} />
                <YAxis dataKey="title" type="category" tick={{ fontSize: 11 }} stroke="#9ca3af" width={120} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #e5e7eb" }} />
                <Bar dataKey="applicants" name="Applicants" fill="#6366f1" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-gray-400">No listings yet.</div>
          )}
        </div>

        {/* Candidate Sources */}
        <div className="card animate-fade-in-up animation-fill-both" style={{ animationDelay: "400ms" }}>
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Candidate Sources</h2>
          {sourceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={sourceData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value">
                  {sourceData.map((entry: any, index: number) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #e5e7eb" }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-gray-400">No candidates yet.</div>
          )}
        </div>

        {/* Stage Times + Top Listings */}
        <div className="card animate-fade-in-up animation-fill-both" style={{ animationDelay: "500ms" }}>
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Stage Durations & Performance</h2>

          {/* Time in stage */}
          {Object.keys(stats.stage_times || {}).length > 0 && (
            <div className="mb-5">
              <h3 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">Avg Days in Stage</h3>
              <div className="grid grid-cols-3 gap-3">
                {Object.entries(stats.stage_times).map(([stage, days]: any) => (
                  <div key={stage} className="rounded-xl bg-gray-50 dark:bg-gray-800/50 p-3 text-center">
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{days}d</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{stage}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Top Performing Listings */}
          {stats.top_listings?.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">Top Performing Roles</h3>
              <div className="space-y-2">
                {stats.top_listings.map((l: any, i: number) => (
                  <div key={i} className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-gray-800 p-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{l.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{l.total} applicants, {l.hired} hired</p>
                    </div>
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", l.rate >= 20 ? "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300" : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300")}>{l.rate}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {Object.keys(stats.stage_times || {}).length === 0 && (stats.top_listings || []).length === 0 && (
            <div className="flex h-48 items-center justify-center text-sm text-gray-400">Start hiring to see performance data.</div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
