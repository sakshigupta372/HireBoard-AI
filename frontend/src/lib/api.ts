const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("hireboard_token");
}

export function setToken(token: string) {
  localStorage.setItem("hireboard_token", token);
}

export function clearToken() {
  localStorage.removeItem("hireboard_token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 401) {
    clearToken();
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed: ${res.status}`);
  }

  return res.json();
}

// ── Auth ──
export const auth = {
  signup: (data: { email: string; name: string; password: string }) =>
    request<{ access_token: string }>("/auth/signup", { method: "POST", body: JSON.stringify(data) }),
  login: (data: { email: string; password: string }) =>
    request<{ access_token: string }>("/auth/login", { method: "POST", body: JSON.stringify(data) }),
  me: () => request<{ id: number; email: string; name: string; created_at: string }>("/auth/me"),
};

// ── Applications ──
export const applications = {
  list: (params?: { status?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.status) query.set("status", params.status);
    if (params?.search) query.set("search", params.search);
    const qs = query.toString();
    return request<any[]>(`/applications${qs ? `?${qs}` : ""}`);
  },
  get: (id: number) => request<any>(`/applications/${id}`),
  create: (data: { company: string; role: string; location?: string; job_url?: string; salary_range?: string }) =>
    request<any>("/applications", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: any) =>
    request<any>(`/applications/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  delete: (id: number) => request<any>(`/applications/${id}`, { method: "DELETE" }),
};

// ── Job Descriptions ──
export const jd = {
  save: (appId: number, raw_text: string) =>
    request<any>(`/applications/${appId}/jd`, { method: "POST", body: JSON.stringify({ raw_text }) }),
  get: (appId: number) => request<any>(`/applications/${appId}/jd`),
};

// ── Resume ──
export const resume = {
  get: () => request<any>("/resume"),
  update: (current_text: string) =>
    request<any>("/resume", { method: "PUT", body: JSON.stringify({ current_text }) }),
  upload: async (file: File) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("hireboard_token") : null;
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_BASE}/resume/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.detail || `Upload failed: ${res.status}`);
    }
    return res.json();
  },
  saveVersion: (title: string) =>
    request<any>("/resume/version", { method: "POST", body: JSON.stringify({ title }) }),
  listVersions: () => request<any[]>("/resume/versions"),
};

// ── AI ──
export const ai = {
  match: (application_id: number) =>
    request<any>("/ai/match", { method: "POST", body: JSON.stringify({ application_id }) }),
  rewriteBullets: (application_id: number) =>
    request<any>("/ai/rewrite-bullets", { method: "POST", body: JSON.stringify({ application_id }) }),
  startInterview: (data: { role: string; company?: string; difficulty?: string; application_id?: number }) =>
    request<any>("/ai/interview/start", { method: "POST", body: JSON.stringify(data) }),
  sendMessage: (session_id: number, message: string) =>
    request<any>("/ai/interview/message", { method: "POST", body: JSON.stringify({ session_id, message }) }),
  getTranscript: (sessionId: number) => request<any[]>(`/ai/interview/${sessionId}`),
  listSessions: () => request<any[]>("/ai/interview"),
  skillsPlan: (application_id: number) =>
    request<any>("/ai/skills-plan", { method: "POST", body: JSON.stringify({ application_id }) }),
};

// ── Analytics ──
export const analytics = {
  stats: () => request<any>("/analytics/stats"),
};

// ── Job Postings ──
export const jobs = {
  list: (params?: { status?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.status) query.set("status", params.status);
    if (params?.search) query.set("search", params.search);
    const qs = query.toString();
    return request<any[]>(`/jobs${qs ? `?${qs}` : ""}`);
  },
  get: (id: number) => request<any>(`/jobs/${id}`),
  create: (data: any) => request<any>("/jobs", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: any) => request<any>(`/jobs/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  delete: (id: number) => request<any>(`/jobs/${id}`, { method: "DELETE" }),
  generateJD: (data: { title: string; skills: string[]; job_type?: string; company?: string }) =>
    request<any>("/jobs/generate-jd", { method: "POST", body: JSON.stringify(data) }),
};

// ── Candidates ──
export const candidates = {
  list: (params?: { search?: string; skills?: string; college?: string; min_gpa?: number; min_exp?: number }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set("search", params.search);
    if (params?.skills) query.set("skills", params.skills);
    if (params?.college) query.set("college", params.college);
    if (params?.min_gpa) query.set("min_gpa", String(params.min_gpa));
    if (params?.min_exp) query.set("min_exp", String(params.min_exp));
    const qs = query.toString();
    return request<any[]>(`/candidates${qs ? `?${qs}` : ""}`);
  },
  get: (id: number) => request<any>(`/candidates/${id}`),
  create: (data: any) => request<any>("/candidates", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: any) => request<any>(`/candidates/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  delete: (id: number) => request<any>(`/candidates/${id}`, { method: "DELETE" }),
  importCSV: async (file: File) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("hireboard_token") : null;
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_BASE}/candidates/import-csv`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    if (!res.ok) { const b = await res.json().catch(() => ({})); throw new Error(b.detail || "Import failed"); }
    return res.json();
  },
  apply: (candidate_id: number, job_posting_id: number) =>
    request<any>("/candidates/apply", { method: "POST", body: JSON.stringify({ candidate_id, job_posting_id }) }),
  updateStage: (appId: number, stage: string) =>
    request<any>(`/candidates/application/${appId}/stage`, { method: "PATCH", body: JSON.stringify({ stage }) }),
  screen: (job_posting_id: number, candidate_ids: number[]) =>
    request<any[]>("/candidates/screen", { method: "POST", body: JSON.stringify({ job_posting_id, candidate_ids }) }),
  addNote: (candidateId: number, content: string) =>
    request<any>(`/candidates/${candidateId}/notes`, { method: "POST", body: JSON.stringify({ content }) }),
  pools: () => request<any[]>("/candidates/pools"),
  createPool: (data: { name: string; description?: string }) =>
    request<any>("/candidates/pools", { method: "POST", body: JSON.stringify(data) }),
  addToPool: (poolId: number, candidate_id: number) =>
    request<any>(`/candidates/pools/${poolId}/add`, { method: "POST", body: JSON.stringify({ candidate_id }) }),
  deletePool: (poolId: number) => request<any>(`/candidates/pools/${poolId}`, { method: "DELETE" }),
  recruiterStats: () => request<any>("/analytics/recruiter"),
};

// ── Reminders ──
export const reminders = {
  create: (appId: number, data: { remind_at: string; type: string }) =>
    request<any>(`/applications/${appId}/reminders`, { method: "POST", body: JSON.stringify(data) }),
  list: (appId: number) => request<any[]>(`/applications/${appId}/reminders`),
  update: (id: number, data: { status: string }) =>
    request<any>(`/reminders/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
};
