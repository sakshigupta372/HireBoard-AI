"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { candidates } from "@/lib/api";
import { formatDate, cn } from "@/lib/utils";
import AppShell from "@/components/AppShell";

export default function CandidateProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const [candidate, setCandidate] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState("");
  const [addingNote, setAddingNote] = useState(false);

  async function load() {
    try {
      const data = await candidates.get(Number(id));
      setCandidate(data);
    } catch {}
    setLoading(false);
  }

  useEffect(() => { load(); }, [id]);

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteText.trim()) return;
    setAddingNote(true);
    try {
      await candidates.addNote(Number(id), noteText);
      setNoteText("");
      load();
    } catch {}
    setAddingNote(false);
  }

  async function handleDelete() {
    if (!confirm("Delete this candidate?")) return;
    await candidates.delete(Number(id));
    router.push("/candidates");
  }

  if (loading) return <AppShell><div className="flex justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-600 border-t-transparent" /></div></AppShell>;
  if (!candidate) return <AppShell><div className="card py-16 text-center"><p className="text-gray-400">Candidate not found.</p></div></AppShell>;

  return (
    <AppShell>
      <div className="mb-6 animate-fade-in">
        <button onClick={() => router.push("/candidates")} className="mb-2 text-sm text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 transition-colors">&larr; Back to Candidates</button>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{candidate.name}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-gray-500 dark:text-gray-400">
              {candidate.email && <span>{candidate.email}</span>}
              {candidate.phone && <><span className="text-gray-300 dark:text-gray-700">|</span><span>{candidate.phone}</span></>}
              {candidate.linkedin_url && <a href={candidate.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-brand-600 dark:text-brand-400 hover:underline">LinkedIn</a>}
            </div>
          </div>
          <button onClick={handleDelete} className="btn-danger text-xs">Delete</button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Profile Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Info Cards */}
          <div className="grid gap-4 sm:grid-cols-4">
            {[
              { label: "College", value: candidate.college || "—" },
              { label: "Degree", value: candidate.degree || "—" },
              { label: "GPA", value: candidate.gpa ? String(candidate.gpa) : "—" },
              { label: "Experience", value: candidate.experience_years ? `${candidate.experience_years} yr` : "—" },
            ].map(item => (
              <div key={item.label} className="card text-center">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{item.label}</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{item.value}</p>
              </div>
            ))}
          </div>

          {/* Skills */}
          {candidate.skills?.length > 0 && (
            <div className="card">
              <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {candidate.skills.map((s: string) => (
                  <span key={s} className="rounded-full bg-brand-50 dark:bg-brand-950/30 px-3 py-1 text-sm font-medium text-brand-700 dark:text-brand-300">{s}</span>
                ))}
              </div>
            </div>
          )}

          {/* Resume */}
          {candidate.resume_text && (
            <div className="card">
              <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">Resume</h2>
              <pre className="whitespace-pre-wrap rounded-xl bg-gray-50 dark:bg-gray-800 p-4 text-sm font-mono text-gray-800 dark:text-gray-200 max-h-[400px] overflow-y-auto">{candidate.resume_text}</pre>
            </div>
          )}

          {/* Application History */}
          {candidate.applications?.length > 0 && (
            <div className="card">
              <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">Application History</h2>
              <div className="space-y-3">
                {candidate.applications.map((app: any) => (
                  <div key={app.id} className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-gray-800 p-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{app.job_title || `Job #${app.job_posting_id}`}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Applied {app.applied_at ? formatDate(app.applied_at) : "—"}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {app.ai_score != null && (
                        <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", app.ai_score >= 70 ? "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300" : app.ai_score >= 40 ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300" : "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300")}>Score: {app.ai_score}</span>
                      )}
                      <span className="rounded-full bg-gray-100 dark:bg-gray-800 px-2.5 py-0.5 text-xs font-semibold text-gray-700 dark:text-gray-300 capitalize">{app.stage}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Notes */}
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">Notes</h2>
            <form onSubmit={handleAddNote} className="mb-4">
              <textarea className="input min-h-[80px] mb-2" placeholder="Add a note..." value={noteText} onChange={e => setNoteText(e.target.value)} />
              <button type="submit" disabled={!noteText.trim() || addingNote} className="btn-primary w-full text-sm">
                {addingNote ? "Adding..." : "Add Note"}
              </button>
            </form>
            {candidate.notes?.length > 0 ? (
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {candidate.notes.map((n: any) => (
                  <div key={n.id} className="rounded-xl bg-gray-50 dark:bg-gray-800 p-3">
                    <p className="text-sm text-gray-800 dark:text-gray-200">{n.content}</p>
                    <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">{formatDate(n.created_at)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 dark:text-gray-500">No notes yet.</p>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
