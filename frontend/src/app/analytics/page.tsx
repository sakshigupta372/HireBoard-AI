"use client";

import { useEffect, useState } from "react";
import { analytics } from "@/lib/api";
import { cn } from "@/lib/utils";
import AppShell from "@/components/AppShell";
import CountUp from "@/components/reactbits/CountUp";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import SplitText from "@/components/reactbits/SplitText";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const STATUS_COLORS: Record<string, string> = {
  saved: "#94a3b8",
  applied: "#3b82f6",
  interview: "#f59e0b",
  offer: "#22c55e",
  rejected: "#ef4444",
};

const STATUS_LABELS: Record<string, string> = {
  saved: "Saved",
  applied: "Applied",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
};

export default function AnalyticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analytics.stats().then(setStats).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AppShell>
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
        </div>
      </AppShell>
    );
  }

  if (!stats) {
    return (
      <AppShell>
        <div className="card py-16 text-center">
          <p className="text-gray-400 dark:text-gray-500">Could not load analytics.</p>
        </div>
      </AppShell>
    );
  }

  const pieData = Object.entries(stats.by_status || {}).map(([key, value]) => ({
    name: STATUS_LABELS[key] || key,
    value: value as number,
    color: STATUS_COLORS[key] || "#6366f1",
  }));

  const statCards = [
    { label: "Total Applications", value: stats.total_applications, suffix: "", icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10", color: "from-brand-500 to-brand-600" },
    { label: "Response Rate", value: stats.response_rate, suffix: "%", icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z", color: "from-blue-500 to-blue-600" },
    { label: "Interview Rate", value: stats.interview_rate, suffix: "%", icon: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z", color: "from-amber-500 to-amber-600" },
    { label: "Offer Rate", value: stats.offer_rate, suffix: "%", icon: "M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z", color: "from-green-500 to-green-600" },
  ];

  return (
    <AppShell>
      <div className="mb-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white"><SplitText text="Analytics" as="span" delay={40} /></h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Track your job search progress</p>
      </div>

      {/* Stat Cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, i) => (
          <SpotlightCard
            key={card.label}
            className="card animate-fade-in animation-fill-both"
            spotlightColor="rgba(99, 102, 241, 0.08)"
          >
            <div className="flex items-center gap-4" style={{ animationDelay: `${i * 100}ms` }}>
              <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg", card.color)}>
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d={card.icon} />
                </svg>
              </div>
              <div>
                <CountUp end={card.value} suffix={card.suffix} className="text-2xl font-bold text-gray-900 dark:text-white" duration={1500} />
                <p className="text-xs text-gray-500 dark:text-gray-400">{card.label}</p>
              </div>
            </div>
          </SpotlightCard>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Weekly Applications Bar Chart */}
        <div className="card animate-fade-in-up animation-fill-both" style={{ animationDelay: "200ms" }}>
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Weekly Applications</h2>
          {stats.weekly_applications?.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stats.weekly_applications}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:opacity-20" />
                <XAxis dataKey="week" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Bar dataKey="count" name="Applications" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-gray-400 dark:text-gray-500">
              No application data yet. Start adding applications!
            </div>
          )}
        </div>

        {/* Status Distribution Pie Chart */}
        <div className="card animate-fade-in-up animation-fill-both" style={{ animationDelay: "300ms" }}>
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Status Distribution</h2>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-gray-400 dark:text-gray-500">
              No applications yet.
            </div>
          )}
        </div>

        {/* Top Companies */}
        <div className="card animate-fade-in-up animation-fill-both" style={{ animationDelay: "400ms" }}>
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Top Companies</h2>
          {stats.top_companies?.length > 0 ? (
            <div className="space-y-3">
              {stats.top_companies.map((c: any, i: number) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-100 dark:bg-brand-900 text-xs font-bold text-brand-700 dark:text-brand-300">
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{c.company}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">{c.count} app{c.count !== 1 ? "s" : ""}</span>
                    </div>
                    <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-400 transition-all duration-500"
                        style={{ width: `${(c.count / (stats.top_companies[0]?.count || 1)) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 dark:text-gray-500">No companies tracked yet.</p>
          )}
        </div>

        {/* AI Usage */}
        <div className="card animate-fade-in-up animation-fill-both" style={{ animationDelay: "500ms" }}>
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">AI Usage</h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-xl bg-brand-50 dark:bg-brand-950/30 p-4 text-center">
              <p className="text-2xl font-bold text-brand-700 dark:text-brand-300">{stats.ai_usage?.total_calls || 0}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">AI Calls</p>
            </div>
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/30 p-4 text-center">
              <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{((stats.ai_usage?.total_tokens || 0) / 1000).toFixed(1)}k</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Tokens</p>
            </div>
            <div className="rounded-xl bg-green-50 dark:bg-green-950/30 p-4 text-center">
              <p className="text-2xl font-bold text-green-700 dark:text-green-300">${stats.ai_usage?.total_cost?.toFixed(4) || "0.00"}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Cost</p>
            </div>
          </div>

          {/* Recent Activity */}
          {stats.recent_activity?.length > 0 && (
            <div className="mt-5">
              <h3 className="mb-3 text-sm font-semibold text-gray-700 dark:text-gray-300">Recent Activity</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {stats.recent_activity.slice(0, 5).map((a: any) => (
                  <div key={a.id} className="flex items-center justify-between rounded-lg border border-gray-200 dark:border-gray-800 p-2.5">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{a.company}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{a.role}</p>
                    </div>
                    <span className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-semibold capitalize",
                      a.status === "offer" ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300" :
                      a.status === "interview" ? "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300" :
                      a.status === "applied" ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300" :
                      a.status === "rejected" ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300" :
                      "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
                    )}>{a.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
