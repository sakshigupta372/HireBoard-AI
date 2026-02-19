"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { candidates } from "@/lib/api";
import { cn } from "@/lib/utils";
import AppShell from "@/components/AppShell";

export default function CandidatesPage() {
  const router = useRouter();
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [skillsFilter, setSkillsFilter] = useState("");
  const [collegeFilter, setCollegeFilter] = useState("");
  const [slideOpen, setSlideOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", linkedin_url: "", college: "", degree: "", gpa: "", skills_input: "", experience_years: "", resume_text: "" });

  async function fetchCandidates() {
    try {
      const data = await candidates.list({ search: search || undefined, skills: skillsFilter || undefined, college: collegeFilter || undefined });
      setList(data);
    } catch {}
    setLoading(false);
  }

  useEffect(() => { fetchCandidates(); }, [search, skillsFilter, collegeFilter]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const skills = form.skills_input.split(",").map(s => s.trim()).filter(Boolean);
    await candidates.create({ ...form, skills, gpa: form.gpa ? Number(form.gpa) : null, experience_years: form.experience_years ? Number(form.experience_years) : 0 });
    setSlideOpen(false);
    setForm({ name: "", email: "", phone: "", linkedin_url: "", college: "", degree: "", gpa: "", skills_input: "", experience_years: "", resume_text: "" });
    fetchCandidates();
  }

  async function handleCSVImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportResult(null);
    try {
      const res = await candidates.importCSV(file);
      setImportResult(`Imported ${res.imported} candidates`);
      fetchCandidates();
    } catch (err: any) {
      setImportResult(err.message || "Import failed");
    }
    setImporting(false);
    e.target.value = "";
  }

  return (
    <AppShell>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Candidates</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{list.length} candidate{list.length !== 1 ? "s" : ""} in database</p>
        </div>
        <div className="flex items-center gap-3">
          <input ref={fileRef} type="file" accept=".csv" onChange={handleCSVImport} className="hidden" />
          <button onClick={() => fileRef.current?.click()} disabled={importing} className="btn-secondary text-sm">
            {importing ? "Importing..." : "Import CSV"}
          </button>
          <button onClick={() => setSlideOpen(true)} className="btn-primary">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
            Add Candidate
          </button>
        </div>
      </div>

      {importResult && (
        <div className="mb-4 rounded-xl bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800 p-3 text-sm text-brand-700 dark:text-brand-300 animate-scale-in">
          {importResult}
        </div>
      )}

      {/* Filters */}
      <div className="mb-5 flex flex-wrap gap-3 animate-fade-in">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>
          <input type="text" placeholder="Search name/email..." className="input w-56 pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <input type="text" placeholder="Filter skills (e.g. React, Python)" className="input w-56" value={skillsFilter} onChange={e => setSkillsFilter(e.target.value)} />
        <input type="text" placeholder="Filter college" className="input w-44" value={collegeFilter} onChange={e => setCollegeFilter(e.target.value)} />
      </div>

      {/* Slide-Over */}
      {slideOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={() => setSlideOpen(false)} />
          <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md animate-slide-in-right">
            <form onSubmit={handleCreate} className="flex h-full flex-col border-l border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-2xl">
              <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 px-6 py-4">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Add Candidate</h2>
                <button type="button" onClick={() => setSlideOpen(false)} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Name *</label><input className="input" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label><input className="input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
                  <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label><input className="input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
                </div>
                <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">LinkedIn URL</label><input className="input" value={form.linkedin_url} onChange={e => setForm({...form, linkedin_url: e.target.value})} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">College</label><input className="input" value={form.college} onChange={e => setForm({...form, college: e.target.value})} /></div>
                  <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Degree</label><input className="input" value={form.degree} onChange={e => setForm({...form, degree: e.target.value})} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">GPA</label><input className="input" type="number" step="0.1" value={form.gpa} onChange={e => setForm({...form, gpa: e.target.value})} /></div>
                  <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Experience (years)</label><input className="input" type="number" step="0.5" value={form.experience_years} onChange={e => setForm({...form, experience_years: e.target.value})} /></div>
                </div>
                <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Skills (comma-separated)</label><input className="input" value={form.skills_input} onChange={e => setForm({...form, skills_input: e.target.value})} placeholder="React, Python, SQL" /></div>
                <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Resume Text</label><textarea className="input min-h-[120px]" value={form.resume_text} onChange={e => setForm({...form, resume_text: e.target.value})} placeholder="Paste resume text..." /></div>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-800 px-6 py-4 flex justify-end gap-3">
                <button type="button" onClick={() => setSlideOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Add Candidate</button>
              </div>
            </form>
          </div>
        </>
      )}

      {/* Candidate Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3,4,5,6].map(i => <div key={i} className="card"><div className="skeleton h-5 w-32 mb-2" /><div className="skeleton h-3 w-48 mb-3" /><div className="flex gap-2"><div className="skeleton h-5 w-16 rounded-full" /><div className="skeleton h-5 w-16 rounded-full" /></div></div>)}</div>
      ) : list.length === 0 ? (
        <div className="card py-16 text-center"><p className="text-gray-400 dark:text-gray-500">No candidates yet. Add manually or import a CSV.</p></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map(c => (
            <div key={c.id} onClick={() => router.push(`/candidates/${c.id}`)} className="card group cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">{c.name}</h3>
                  {c.email && <p className="text-xs text-gray-500 dark:text-gray-400">{c.email}</p>}
                </div>
                <span className="rounded-md bg-gray-100 dark:bg-gray-800 px-2 py-0.5 text-xs text-gray-600 dark:text-gray-400 capitalize">{c.source}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {(c.skills || []).slice(0, 5).map((s: string) => (
                  <span key={s} className="rounded-full bg-brand-50 dark:bg-brand-950/30 px-2 py-0.5 text-[10px] font-medium text-brand-700 dark:text-brand-300">{s}</span>
                ))}
                {(c.skills || []).length > 5 && <span className="text-[10px] text-gray-400">+{c.skills.length - 5}</span>}
              </div>
              <div className="flex items-center gap-4 text-xs text-gray-400 dark:text-gray-500 pt-2 border-t border-gray-100 dark:border-gray-800">
                {c.college && <span>{c.college}</span>}
                {c.experience_years > 0 && <span>{c.experience_years}yr exp</span>}
                {c.gpa && <span>GPA: {c.gpa}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
