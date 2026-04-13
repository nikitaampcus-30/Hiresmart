/**
 * HireSmart API Service Layer
 * Backend: FastAPI
 * Auth: JWT (Bearer)
 */

import { User, Resume, Job, Application, ApplicationStatus } from "@/types";

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────
const API_BASE_URL = "http://localhost:8000";

// ─────────────────────────────────────────────────────────────
// Token helpers
// ─────────────────────────────────────────────────────────────
const getToken = () => localStorage.getItem("token");
const setToken = (t: string) => localStorage.setItem("token", t);
const clearToken = () => localStorage.removeItem("token");

// ─────────────────────────────────────────────────────────────
// HTTP helpers
// ─────────────────────────────────────────────────────────────
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({ detail: res.statusText }));
  if (!res.ok) throw new Error(data.detail || "Request failed");
  return data as T;
}

async function upload<T>(endpoint: string, formData: FormData): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || "Upload failed");
  return data as T;
}

// =============================================================================
// AUTH → /auth/*
// =============================================================================
export const authApi = {
  async login(email: string, password: string) {
    const form = new URLSearchParams({ username: email, password });
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail);
    setToken(data.access_token);
    return { token: data.access_token };
  },

  async logout() {
    await request("/auth/logout", { method: "POST" });
    clearToken();
  },

  async me(): Promise<User> {
    return request("/auth/me");
  },
};

// =============================================================================
// USERS → /users/*
// =============================================================================
export const usersApi = {
  getMe(): Promise<User> {
    return request("/users/me");
  },

  updateMe(payload: Partial<User>): Promise<User> {
    return request("/users/me", { method: "PUT", body: JSON.stringify(payload) });
  },
};

// =============================================================================
// RESUMES → /resumes/*
// =============================================================================
export const resumeApi = {
  get(): Promise<Resume | null> {
    return request("/resumes/");
  },

  upload(file: File): Promise<Resume> {
    const fd = new FormData();
    fd.append("file", file);
    return upload("/resumes/upload", fd);
  },

  delete(): Promise<void> {
    return request("/resumes/", { method: "DELETE" });
  },
};

// =============================================================================
// APPLICATIONS (candidate actions + status updates)
// =============================================================================
export const applicationsApi = {
  apply(jobId: number): Promise<Application> {
    return request("/applications/", {
      method: "POST",
      body: JSON.stringify({ job_id: jobId }),
    });
  },

  updateStatus(
    applicationId: number,
    status: ApplicationStatus
  ): Promise<Application> {
    return request(`/applications/${applicationId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },
};

// =============================================================================
// RECRUITER APPLICATIONS → /applications/recruiter
// =============================================================================
export const recruiterApplicationsApi = {
  getAll(): Promise<Application[]> {
    return request("/applications/recruiter");
  },
};

// =============================================================================
// RECRUITER DASHBOARD → /api/v1/dashboard
// =============================================================================
export const recruiterDashboardApi = {
  getDashboard(): Promise<{
    recruiter_name: string;
    stats: {
      total_jobs: number;
      active_jobs: number;
      total_applicants: number;
      shortlisted: number;
    };
    recent_jobs: any[];
    recent_applicants: any[];
  }> {
    return request("/api/v1/dashboard");
  },
};

// =============================================================================
// MANAGE JOBS (Recruiter) → /api/v1/manage-jobs
// =============================================================================
export const manageJobsApi = {
  list(params?: {
    status?: "active" | "closed" | "draft";
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    total: number;
    page: number;
    limit: number;
    jobs: Job[];
  }> {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.search) qs.set("search", params.search);
    if (params?.page) qs.set("page", String(params.page));
    if (params?.limit) qs.set("limit", String(params.limit));
    return request(`/api/v1/manage-jobs?${qs}`);
  },

  create(payload: any): Promise<Job> {
    return request("/api/v1/manage-jobs", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getById(jobId: number): Promise<Job> {
    return request(`/api/v1/manage-jobs/?job_id=${jobId}`);
  },

  update(jobId: number, payload: Partial<Job>): Promise<Job> {
    return request(`/api/v1/manage-jobs/?job_id=${jobId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  updateStatus(
    jobId: number,
    status: "active" | "closed" | "draft"
  ): Promise<Job> {
    return request(`/api/v1/manage-jobs/status?job_id=${jobId}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  remove(jobId: number): Promise<void> {
    return request(`/api/v1/manage-jobs/?job_id=${jobId}`, {
      method: "DELETE",
    });
  },
};

// =============================================================================
// CREATE JOB (Recruiter) → /api/v1/jobs
// Matches backend router: createJob.py
// =============================================================================
export const createJobApi = {
  /**
   * POST /api/v1/jobs
   * Triggered by the "Create Job" submit button
   */
  async create(payload: {
    title: string;
    description: string;
    required_skills: string[];
    min_experience: number;
    location: string;
    job_type: string;
  }): Promise<Job> {
    return request("/api/v1/jobs", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};


// =============================================================================
// APPLICANTS (Recruiter) → /api/v1/applicants
// Matches backend router: applicant.py
// =============================================================================
export const applicantsApi = {
  /**
   * GET /api/v1/applicants
   * Powers Applicants table, filters, search, pagination
   */
  async list(params?: {
    search?: string;
    status?: "applied" | "shortlisted" | "rejected" | "selected";
    page?: number;
    limit?: number;
  }): Promise<{
    total: number;
    page: number;
    limit: number;
    applicants: {
      id: string;
      candidate_id: string;
      name: string;
      email: string;
      job_id: string;
      job_title: string;
      match_score: number;
      skills: string[];
      experience_years: number;
      status: "applied" | "shortlisted" | "rejected" | "selected";
      resume_url: string | null;
      applied_at: string;
    }[];
  }> {
    const qs = new URLSearchParams();
    if (params?.search) qs.set("search", params.search);
    if (params?.status) qs.set("status", params.status);
    if (params?.page) qs.set("page", String(params.page));
    if (params?.limit) qs.set("limit", String(params.limit));

    return request(`/api/v1/applicants?${qs.toString()}`);
  },

  /**
   * GET /api/v1/applicants/?application_id=
   * Fetch single applicant (resume view / side drawer)
   */
  async getById(applicationId: string): Promise<{
    id: string;
    candidate_id: string;
    name: string;
    email: string;
    job_id: string;
    job_title: string;
    match_score: number;
    skills: string[];
    experience_years: number;
    status: string;
    resume_url: string | null;
    applied_at: string;
  }> {
    return request(
      `/api/v1/applicants/?application_id=${applicationId}`
    );
  },

  /**
   * PATCH /api/v1/applicants/status?application_id=
   * Update applicant status from dropdown
   */
  async updateStatus(
    applicationId: string,
    status: "applied" | "shortlisted" | "rejected" | "selected"
  ): Promise<void> {
    await request(
      `/api/v1/applicants/status?application_id=${applicationId}`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }
    );
  },
};