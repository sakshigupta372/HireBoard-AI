"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ai } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import AppShell from "@/components/AppShell";

export default function InterviewPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ role: "", company: "", difficulty: "medium" });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    ai.listSessions().then(setSessions).catch(() => {}).finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await ai.startInterview(form);
      router.push(`/interview/${res.session_id}`);
    } catch {}
    setCreating(false);
  }

  return (
    <AppShell>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mock Interviews</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Practice with AI-generated interview questions</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">+ New Session</button>
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <form onSubmit={handleCreate} className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-2xl animate-scale-in">
            <h2 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">Start Mock Interview</h2>
            <div className="space-y-3">
              <input className="input" placeholder="Role (e.g., Frontend Engineer) *" required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
              <input className="input" placeholder="Company (optional)" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
              <select className="input" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={creating} className="btn-primary">{creating ? "Starting..." : "Start Interview"}</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" />
        </div>
      ) : sessions.length === 0 ? (
        <div className="card py-16 text-center">
          <p className="text-gray-400 dark:text-gray-500">No interview sessions yet. Start your first mock interview!</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sessions.map((s: any) => (
            <div
              key={s.id}
              onClick={() => router.push(`/interview/${s.id}`)}
              className="card cursor-pointer transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 hover:border-brand-300 dark:hover:border-brand-700"
            >
              <p className="font-semibold text-gray-900 dark:text-white">{s.role}</p>
              {s.company && <p className="text-sm text-gray-600 dark:text-gray-400">{s.company}</p>}
              <div className="mt-2 flex items-center gap-2">
                <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-medium text-brand-700 capitalize">{s.difficulty}</span>
                <span className="text-xs text-gray-400">{formatDate(s.created_at)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
