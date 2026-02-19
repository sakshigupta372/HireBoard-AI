"use client";

import { useEffect, useState, useRef } from "react";
import { resume } from "@/lib/api";
import { formatDate, cn } from "@/lib/utils";
import AppShell from "@/components/AppShell";

export default function ResumePage() {
  const [text, setText] = useState("");
  const [versions, setVersions] = useState<any[]>([]);
  const [versionTitle, setVersionTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [showVersions, setShowVersions] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function load() {
      try {
        const [r, v] = await Promise.all([resume.get(), resume.listVersions()]);
        setText(r.current_text || "");
        setVersions(v);
      } catch {}
      setLoading(false);
    }
    load();
  }, []);

  async function handleFileUpload(file: File) {
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !["pdf", "docx", "txt"].includes(ext)) {
      setUploadError("Please upload a PDF, DOCX, or TXT file.");
      return;
    }
    setUploading(true);
    setUploadError("");
    try {
      const res = await resume.upload(file);
      setText(res.current_text || "");
    } catch (err: any) {
      setUploadError(err.message || "Upload failed");
    }
    setUploading(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileUpload(file);
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
    e.target.value = "";
  }

  async function handleSave() {
    setSaving(true);
    try {
      await resume.update(text);
    } catch {}
    setSaving(false);
  }

  async function handleSaveVersion() {
    if (!versionTitle.trim()) return;
    try {
      await resume.saveVersion(versionTitle);
      const v = await resume.listVersions();
      setVersions(v);
      setVersionTitle("");
    } catch {}
  }

  function handleRestoreVersion(v: any) {
    setText(v.resume_text);
    setSelectedVersion(null);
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

  return (
    <AppShell>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Resume Editor</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Edit your master resume. Save versions for history.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowVersions(!showVersions)} className="btn-secondary text-sm">
            {showVersions ? "Hide Versions" : `Versions (${versions.length})`}
          </button>
          <button onClick={handleSave} disabled={saving} className="btn-primary text-sm">
            {saving ? "Saving..." : "Save Resume"}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className={showVersions ? "lg:col-span-2" : "lg:col-span-3"}>
          {/* Upload Zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => !uploading && fileInputRef.current?.click()}
            className={cn(
              "mb-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 transition-all duration-200",
              dragOver
                ? "border-brand-400 bg-brand-50/50 dark:border-brand-500 dark:bg-brand-950/30"
                : "border-gray-300 dark:border-gray-700 hover:border-brand-300 hover:bg-gray-50 dark:hover:border-brand-600 dark:hover:bg-gray-900/50",
              uploading && "pointer-events-none opacity-60"
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt"
              onChange={handleFileSelect}
              className="hidden"
            />
            {uploading ? (
              <div className="flex items-center gap-3">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
                <span className="text-sm font-medium text-brand-600 dark:text-brand-400">Parsing resume...</span>
              </div>
            ) : (
              <>
                <svg className="mb-2 h-8 w-8 text-gray-400 dark:text-gray-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Drop your resume here or <span className="text-brand-600 dark:text-brand-400">click to browse</span>
                </p>
                <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">PDF, DOCX, or TXT — max 10MB</p>
              </>
            )}
          </div>
          {uploadError && (
            <div className="mb-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 p-3 text-sm text-red-700 dark:text-red-300 animate-scale-in">
              {uploadError}
            </div>
          )}

          <div className="card">
            <textarea
              className="input min-h-[500px] font-mono text-sm leading-relaxed"
              placeholder="Paste your resume text here...&#10;&#10;EXPERIENCE&#10;- Software Engineer at Company X (2022-Present)&#10;  - Built feature Y that increased Z by 30%&#10;&#10;EDUCATION&#10;- B.S. Computer Science, University (2022)"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <div className="mt-3 flex items-center gap-2">
              <input
                className="input flex-1"
                placeholder="Version name (e.g., 'SWE Resume v2')"
                value={versionTitle}
                onChange={(e) => setVersionTitle(e.target.value)}
              />
              <button onClick={handleSaveVersion} disabled={!versionTitle.trim() || !text} className="btn-secondary text-sm whitespace-nowrap">
                Save Snapshot
              </button>
            </div>
          </div>
        </div>

        {showVersions && (
          <div className="lg:col-span-1">
            <div className="card">
              <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">Version History</h2>
              {versions.length === 0 ? (
                <p className="text-sm text-gray-400">No versions saved yet.</p>
              ) : (
                <div className="space-y-2 max-h-[500px] overflow-y-auto">
                  {versions.map((v: any) => (
                    <div
                      key={v.id}
                      className="cursor-pointer rounded-xl border border-gray-200 dark:border-gray-800 p-3 transition-all duration-200 hover:border-brand-300 hover:bg-brand-50 dark:hover:border-brand-700 dark:hover:bg-brand-950/30"
                      onClick={() => setSelectedVersion(v)}
                    >
                      <p className="font-medium text-gray-900 dark:text-white text-sm">{v.title}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">{formatDate(v.created_at)}</p>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{v.resume_text.substring(0, 100)}...</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Version Preview Modal */}
      {selectedVersion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 shadow-2xl max-h-[80vh] overflow-y-auto animate-scale-in">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">{selectedVersion.title}</h2>
                <p className="text-xs text-gray-400 dark:text-gray-500">{formatDate(selectedVersion.created_at)}</p>
              </div>
              <button onClick={() => setSelectedVersion(null)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xl transition-colors">&times;</button>
            </div>
            <pre className="whitespace-pre-wrap rounded-xl bg-gray-50 dark:bg-gray-800 p-4 text-sm font-mono text-gray-800 dark:text-gray-200">{selectedVersion.resume_text}</pre>
            <div className="mt-4 flex justify-end gap-3">
              <button onClick={() => setSelectedVersion(null)} className="btn-secondary">Close</button>
              <button onClick={() => handleRestoreVersion(selectedVersion)} className="btn-primary">Restore This Version</button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
