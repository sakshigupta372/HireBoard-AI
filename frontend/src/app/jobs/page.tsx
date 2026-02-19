"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { jobs } from "@/lib/api";
import { formatDate, cn } from "@/lib/utils";
import AppShell from "@/components/AppShell";

const JOB_TYPES = [
  { key: "fulltime", label: "Full-time" },
  { key: "internship", label: "Internship" },
  { key: "freelance", label: "Freelance" },
  { key: "contract", label: "Contract" },
];

export default function JobPostingsPage() {
  const router = useRouter();
  const [jobList, setJobList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [slideOpen, setSlideOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [form, setForm] = useState({ title: "", company: "", job_type: "fulltime", location: "", remote: "onsite", salary_min: "", salary_max: "", duration: "", skills_input: "", description: "", requirements: "" });

  useEffect(() => { jobs.list().then(setJobList).catch(() => {}).finally(() => setLoading(false)); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const skills = form.skills_input.split(",").map(s => s.trim()).filter(Boolean);
    await jobs.create({ ...form, skills, salary_min: form.salary_min ? Number(form.salary_min) : null, salary_max: form.salary_max ? Number(form.salary_max) : null });
    setSlideOpen(false);
    setForm({ title: "", company: "", job_type: "fulltime", location: "", remote: "onsite", salary_min: "", salary_max: "", duration: "", skills_input: "", description: "", requirements: "" });
    const data = await jobs.list();
    setJobList(data);
  }

  async function handleGenerateJD() {
    if (!form.title) return;
    setGenerating(true);
    try {
      const skills = form.skills_input.split(",").map(s => s.trim()).filter(Boolean);
      const res = await jobs.generateJD({ title: form.title, skills, job_type: form.job_type, company: form.company });
      if (res && !res.error) {
        setForm(f => ({ ...f, description: res.description || "", requirements: res.requirements || "", skills_input: res.suggested_skills ? res.suggested_skills.join(", ") : f.skills_input }));
      }
    } catch {}
    setGenerating(false);
  }

  async function handleToggleStatus(job: any) {
    const newStatus = job.status === "active" ? "paused" : "active";
    await jobs.update(job.id, { status: newStatus });
    const data = await jobs.list();
    setJobList(data);
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this job posting?")) return;
    await jobs.delete(id);
    const data = await jobs.list();
    setJobList(data);
  }

  return (
    <AppShell>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Job Postings</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{jobList.length} listing{jobList.length !== 1 ? "s" : ""}</p>
        </div>
        <button onClick={() => setSlideOpen(true)} className="btn-primary">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
          Post a Job
        </button>
      </div>

      {/* Slide-Over */}
      {slideOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={() => setSlideOpen(false)} />
          <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg animate-slide-in-right">
            <form onSubmit={handleCreate} className="flex h-full flex-col border-l border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-2xl">
              <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 px-6 py-4">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">New Job Posting</h2>
                <button type="button" onClick={() => setSlideOpen(false)} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Job Title *</label><input className="input" required value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g. Frontend Engineer" /></div>
                <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Company *</label><input className="input" required value={form.company} onChange={e => setForm({...form, company: e.target.value})} placeholder="e.g. Google" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Type</label><select className="input" value={form.job_type} onChange={e => setForm({...form, job_type: e.target.value})}>{JOB_TYPES.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}</select></div>
                  <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Remote</label><select className="input" value={form.remote} onChange={e => setForm({...form, remote: e.target.value})}><option value="onsite">On-site</option><option value="remote">Remote</option><option value="hybrid">Hybrid</option></select></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Location</label><input className="input" value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="e.g. San Francisco" /></div>
                  <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Duration</label><input className="input" value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} placeholder="e.g. 6 months" /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Salary Min</label><input className="input" type="number" value={form.salary_min} onChange={e => setForm({...form, salary_min: e.target.value})} placeholder="e.g. 80000" /></div>
                  <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Salary Max</label><input className="input" type="number" value={form.salary_max} onChange={e => setForm({...form, salary_max: e.target.value})} placeholder="e.g. 120000" /></div>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Skills (comma-separated)</label>
                  <input className="input" value={form.skills_input} onChange={e => setForm({...form, skills_input: e.target.value})} placeholder="React, TypeScript, Node.js" />
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={handleGenerateJD} disabled={generating || !form.title} className="btn-secondary text-xs">
                    {generating ? "Generating..." : "AI Generate Description"}
                  </button>
                  <span className="text-xs text-gray-400">Uses AI to write the JD from title + skills</span>
                </div>
                <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label><textarea className="input min-h-[150px]" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Job description..." /></div>
                <div><label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Requirements</label><textarea className="input min-h-[100px]" value={form.requirements} onChange={e => setForm({...form, requirements: e.target.value})} placeholder="Requirements..." /></div>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-800 px-6 py-4 flex justify-end gap-3">
                <button type="button" onClick={() => setSlideOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Post Job</button>
              </div>
            </form>
          </div>
        </>
      )}

      {/* Job List */}
      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="card"><div className="skeleton h-5 w-48 mb-2" /><div className="skeleton h-4 w-32" /></div>)}</div>
      ) : jobList.length === 0 ? (
        <div className="card py-16 text-center"><p className="text-gray-400 dark:text-gray-500">No job postings yet. Create your first one!</p></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {jobList.map(job => (
            <div key={job.id} className="card group transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer" onClick={() => router.push(`/jobs/${job.id}`)}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 dark:text-white truncate group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">{job.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{job.company}</p>
                </div>
                <span className={cn("ml-2 rounded-full px-2.5 py-0.5 text-xs font-semibold flex-shrink-0", job.status === "active" ? "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300" : job.status === "paused" ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300" : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300")}>{job.status}</span>
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="rounded-md bg-brand-50 dark:bg-brand-950/30 px-2 py-0.5 text-xs font-medium text-brand-700 dark:text-brand-300 capitalize">{job.job_type}</span>
                {job.remote && <span className="rounded-md bg-gray-100 dark:bg-gray-800 px-2 py-0.5 text-xs text-gray-600 dark:text-gray-400 capitalize">{job.remote}</span>}
                {job.location && <span className="rounded-md bg-gray-100 dark:bg-gray-800 px-2 py-0.5 text-xs text-gray-600 dark:text-gray-400">{job.location}</span>}
              </div>
              {(job.salary_min || job.salary_max) && (
                <p className="text-sm font-medium text-green-600 dark:text-green-400 mb-2">
                  {job.salary_min && job.salary_max ? `$${(job.salary_min/1000).toFixed(0)}k - $${(job.salary_max/1000).toFixed(0)}k` : job.salary_min ? `From $${(job.salary_min/1000).toFixed(0)}k` : `Up to $${(job.salary_max/1000).toFixed(0)}k`}
                </p>
              )}
              <div className="flex items-center justify-between text-xs text-gray-400 dark:text-gray-500 pt-2 border-t border-gray-100 dark:border-gray-800">
                <span>{job.applicant_count} applicant{job.applicant_count !== 1 ? "s" : ""}</span>
                <span>{formatDate(job.created_at)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
