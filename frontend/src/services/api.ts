/**
 * HireSmart API Service Layer
 * Backend: FastAPI  |  Auth: JWT Bearer
 *
 * Route sources (backend files):
 *   auth.py            → /auth/*
 *   users.py           → /users/*
 *   resume.py          → /resumes/*
 *   application.py     → /applications/*
 *   applicant.py       → /api/v1/applicants/*       (recruiter side)
 *   createJob.py       → /api/v1/jobs  POST
 *   ManageJobs.py      → /api/v1/manage-jobs/*
 *   BrowseJobs.py      → /jobs/*                    (candidate browse)
 *   MatchedJobs.py     → /matched-jobs/*
 *   CandidateDashboard.py → /dashboard/*
 *   recruiterdashboard.py → /api/v1/dashboard
 *   ai_match.py        → /ai/match
 */

// ─────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────
const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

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
      ...(options.headers ?? {}),
    },
  });

  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => ({ detail: res.statusText }));
  if (!res.ok) throw new Error(data.detail ?? "Request failed");

  return data as T;
}

async function upload<T>(endpoint: string, formData: FormData): Promise<T> {
  const token = getToken();

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });

  const data = await res.json().catch(() => ({ detail: res.statusText }));
  if (!res.ok) throw new Error(data.detail ?? "Upload failed");

  return data as T;
}

// ─────────────────────────────────────────────────────────────
// Shared types (aligned with backend schemas)
// ─────────────────────────────────────────────────────────────

/** auth.py → MeResponse */
export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  location?: string;
  bio?: string;
  created_at?: string;
}

function normalizeUser(user: unknown): User {
  const raw = user as Record<string, unknown>;
  return {
    id: String(raw.id ?? ""),
    name: String(raw.full_name ?? raw.name ?? ""),
    email: String(raw.email ?? ""),
    role: String(raw.role ?? ""),
    phone: raw.phone ? String(raw.phone) : undefined,
    location: raw.location ? String(raw.location) : undefined,
    bio: raw.bio ? String(raw.bio) : undefined,
    created_at: raw.created_at ? String(raw.created_at) : undefined,
  };
}

/** auth.py → TokenResponse */
export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

/** resume.py → ResumeResponse */
export interface Resume {
  id: number;
  filename: string;           // ← NOT file_name
  file_url: string;
  uploaded_date: string;      // ← NOT uploaded_at
  is_verified: boolean;
}

/** resume.py → ParsedResumeResponse */
export interface ParsedResume {
  resume_id: number;
  skills: string[];
  education: { degree: string; institution: string; year: number }[];
  experience: {
    title: string;
    company: string;
    start_year: number;
    end_year: number | null;
    description: string;
  }[];
  certifications: string[];
}

/**
 * application.py → ApplicationResponse
 * Used by candidate-facing application routes.
 */
export type ApplicationStatus =
  | "Applied"
  | "Shortlisted"
  | "Interview"
  | "Selected"
  | "Rejected"
  | "Withdrawn"
  | "Offer";

export interface Application {
  id: number;
  job_id: number;
  job_title: string;
  company: string;
  match_percentage: number | null;  // ← NOT match_score
  status: ApplicationStatus;
  applied_date: string;             // ← NOT applied_at
  notes?: string;
}

export interface ApplicationListResponse {
  total: number;
  applications: Application[];      // ← NOT jobs[]
}

export interface ApplicationStatusCounts {
  all: number;
  applied: number;
  shortlisted: number;
  interview: number;
  selected: number;
  rejected: number;
  offer: number;
}

/**
 * BrowseJobs.py → JobListItemResponse
 * Used by the candidate browse & job detail pages.
 */
export interface BrowseJob {
  id: number;
  title: string;
  company: string;
  location: string;
  workplace_type: "Remote" | "Hybrid" | "Onsite";  // ← NOT job_type
  description: string;
  skills: string[];
  experience_years_label: string;   // ← NOT min_experience (e.g. "3+ years")
  posted_date: string;              // ← NOT created_at
  match_percentage: number | null;
}

export interface BrowseJobDetail extends BrowseJob {
  full_description: string;
  is_shortlisted: boolean;
  has_applied: boolean;
}

export interface BrowseJobListResponse {
  total: number;
  jobs: BrowseJob[];
}

export interface ApplyResponse {
  application_id: number;
  job_id: number;
  status: ApplicationStatus;
  applied_date: string;
}

export interface ShortlistResponse {
  job_id: number;
  is_shortlisted: boolean;
}

/**
 * MatchedJobs.py → MatchedJobResponse
 */
export interface MatchedSkill {
  name: string;
  matched: boolean;
}

export interface MatchedJob {
  id: number;
  title: string;
  company: string;
  location: string;
  workplace_type: "Remote" | "Hybrid" | "Onsite";
  experience_years_label: string;
  match_percentage: number;
  is_top_match: boolean;
  skills: MatchedSkill[];
  matched_skill_names: string[];
}

export interface MatchedJobsResponse {
  total: number;
  jobs: MatchedJob[];
}

/**
 * ManageJobs.py / createJob.py → JobRead / JobResponse
 * Recruiter-side job shape.
 */
export interface RecruiterJob {
  id: number;
  title: string;
  description: string;
  required_skills: string[];
  min_experience: number;
  location: string;
  job_type: "Remote" | "Hybrid" | "Onsite";
  status: "active" | "closed" | "draft";  // ← lowercase from backend
  applicants_count: number;
  created_at: string;
  recruiter_id: string;
}

export interface RecruiterJobListResponse {
  total: number;
  page: number;
  limit: number;
  jobs: RecruiterJob[];
}

/**
 * applicant.py → row dict (recruiter applicants view)
 */
export interface ApplicantRow {
  id: string;
  candidate_id: string;
  name: string;
  email: string;
  job_id: string;
  job_title: string;
  match_score: number;
  skills: string[];
  experience_years: number;
  status: "applied" | "shortlisted" | "rejected" | "selected"; // lowercase
  resume_url: string | null;
  applied_at: string;
}

export interface ApplicantListResponse {
  total: number;
  page: number;
  limit: number;
  applicants: ApplicantRow[];
}

/**
 * recruiterdashboard.py → DashboardResponse
 */
export interface RecruiterDashboard {
  recruiter_name: string;
  stats: {
    total_jobs: number;
    active_jobs: number;
    total_applicants: number;
    shortlisted: number;
  };
  recent_jobs: {
    id: number;
    title: string;
    location: string;
    workplace_type: string;
    applicants_count: number;
    created_at: string;
    status: string;
  }[];
  recent_applicants: {
    application_id: number;
    candidate_name: string;
    job_title: string;
    status: string;
    applied_at: string;
  }[];
}

/**
 * CandidateDashboard.py → CandidateDashboardResponse
 */
export interface CandidateDashboard {
  candidate_name: string;
  stats: {
    applications: number;
    shortlisted: number;
    matched_jobs: number;
    profile_strength: number;
  };
  recommended_jobs: {
    id: number;
    title: string;
    company: string;
    location: string;
    match_percentage: number;
    skills: { name: string }[];
    is_remote: boolean;
  }[];
  recent_applications: {
    id: number;
    job_title: string;
    company: string;
    applied_date: string;
    status: ApplicationStatus;
  }[];
  skills: { name: string }[];
}

// =============================================================================
// AUTH  →  /auth/*
// auth.py: POST /register, POST /login, POST /logout, GET /me
// =============================================================================
export const authApi = {
  /** POST /auth/login  (OAuth2 form body) */
  async login(email: string, password: string): Promise<TokenResponse> {
    const form = new URLSearchParams({ username: email, password });

    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.detail ?? "Login failed");

    setToken(data.access_token);
    return data as TokenResponse;
  },

  /** POST /auth/register */
  async register(
    full_name: string,
    email: string,
    password: string,
    role: string
  ): Promise<TokenResponse> {
    const data = await request<TokenResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ full_name, email, password, role }),
    });
    setToken(data.access_token);
    return data;
  },

  /** POST /auth/logout */
  async logout(): Promise<void> {
    await request("/auth/logout", { method: "POST" });
    clearToken();
  },

  /** GET /auth/me */
  async me(): Promise<User> {
    const raw = await request<unknown>("/auth/me");
    return normalizeUser(raw);
  },
};

// =============================================================================
// USERS  →  /users/*
// users.py: GET /me, PUT /me, PUT /me/password, DELETE /me
// =============================================================================
export const usersApi = {
  /** GET /users/me */
  async getMe(): Promise<User> {
    const raw = await request<unknown>("/users/me");
    return normalizeUser(raw);
  },

  /** PUT /users/me */
  updateMe(payload: {
    full_name: string;
    email: string;
    phone?: string;
    location?: string;
    bio?: string;
  }): Promise<User> {
    return request<User>("/users/me", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  /** PUT /users/me/password */
  changePassword(current_password: string, new_password: string): Promise<void> {
    return request<void>("/users/me/password", {
      method: "PUT",
      body: JSON.stringify({ current_password, new_password }),
    });
  },

  /** DELETE /users/me */
  deleteAccount(): Promise<void> {
    return request<void>("/users/me", { method: "DELETE" });
  },
};

// =============================================================================
// RESUME  →  /resumes/*
// resume.py: GET /, POST /upload, DELETE /, GET /parsed, GET /download
// =============================================================================
export const resumeApi = {
  /** GET /resumes/ */
  getResume(): Promise<Resume | null> {
    return request<Resume | null>("/resumes/");
  },

  /** POST /resumes/upload  (multipart) */
  uploadResume(file: File): Promise<Resume> {
    const fd = new FormData();
    fd.append("file", file);
    return upload<Resume>("/resumes/upload", fd);
  },

  /** DELETE /resumes/ */
  deleteResume(): Promise<void> {
    return request<void>("/resumes/", { method: "DELETE" });
  },

  /** GET /resumes/parsed */
  getParsed(): Promise<ParsedResume> {
    return request<ParsedResume>("/resumes/parsed");
  },

  /** GET /resumes/download  — opens in new tab */
  downloadUrl(): string {
    return `${API_BASE_URL}/resumes/download`;
  },
};

// =============================================================================
// APPLICATIONS  →  /applications/*   (candidate)
// application.py: GET /, GET /counts, POST /, GET /{id}, PATCH /{id}/status,
//                 DELETE /{id}
// =============================================================================
export const applicationsApi = {
  /**
   * GET /applications/
   * Returns { total, applications[] }  ← NOT a plain array
   */
  getMyApplications(params?: {
    status?: ApplicationStatus;
    q?: string;
    order_by?: string;
    order_dir?: "asc" | "desc";
    page?: number;
    page_size?: number;
  }): Promise<ApplicationListResponse> {
    const qs = new URLSearchParams();
    if (params?.status)    qs.set("status", params.status);
    if (params?.q)         qs.set("q", params.q);
    if (params?.order_by)  qs.set("order_by", params.order_by);
    if (params?.order_dir) qs.set("order_dir", params.order_dir);
    if (params?.page)      qs.set("page", String(params.page));
    if (params?.page_size) qs.set("page_size", String(params.page_size));

    return request<ApplicationListResponse>(`/applications/?${qs.toString()}`);
  },

  /** GET /applications/counts */
  getCounts(): Promise<ApplicationStatusCounts> {
    return request<ApplicationStatusCounts>("/applications/counts");
  },

  /** POST /applications/  — apply to a job */
  apply(job_id: number): Promise<Application> {
    return request<Application>("/applications/", {
      method: "POST",
      body: JSON.stringify({ job_id }),
    });
  },

  /** GET /applications/{id} */
  getById(applicationId: number): Promise<Application> {
    return request<Application>(`/applications/${applicationId}`);
  },

  /** PATCH /applications/{id}/status */
  updateStatus(
    applicationId: number,
    status: ApplicationStatus,
    notes?: string
  ): Promise<Application> {
    return request<Application>(`/applications/${applicationId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, notes }),
    });
  },

  /** DELETE /applications/{id}  — withdraw */
  withdraw(applicationId: number): Promise<void> {
    return request<void>(`/applications/${applicationId}`, {
      method: "DELETE",
    });
  },
};

// =============================================================================
// BROWSE JOBS  →  /jobs/*   (candidate)
// BrowseJobs.py: GET /, GET /{id}, POST /{id}/apply, POST /{id}/shortlist
// =============================================================================
export const browseJobsApi = {
  /** GET /jobs/ */
  list(params?: {
    q?: string;
    location?: string;
    workplace_type?: "Remote" | "Hybrid" | "Onsite";
    skills?: string[];
    min_match?: number;
    page?: number;
    page_size?: number;
    order_by?: string;
  }): Promise<BrowseJobListResponse> {
    const qs = new URLSearchParams();
    if (params?.q)              qs.set("q", params.q);
    if (params?.location)       qs.set("location", params.location);
    if (params?.workplace_type) qs.set("workplace_type", params.workplace_type);
    if (params?.min_match != null) qs.set("min_match", String(params.min_match));
    if (params?.page)           qs.set("page", String(params.page));
    if (params?.page_size)      qs.set("page_size", String(params.page_size));
    if (params?.order_by)       qs.set("order_by", params.order_by);
    params?.skills?.forEach((s) => qs.append("skills", s));

    return request<BrowseJobListResponse>(`/jobs/?${qs.toString()}`);
  },

  /** GET /jobs/{id} */
  getDetail(jobId: number): Promise<BrowseJobDetail> {
    return request<BrowseJobDetail>(`/jobs/${jobId}`);
  },

  /**
   * POST /jobs/{id}/apply
   * Returns ApplyResponse, NOT void
   */
  apply(jobId: number): Promise<ApplyResponse> {
    return request<ApplyResponse>(`/jobs/${jobId}/apply`, { method: "POST" });
  },

  /** POST /jobs/{id}/shortlist  — toggle bookmark */
  toggleShortlist(jobId: number): Promise<ShortlistResponse> {
    return request<ShortlistResponse>(`/jobs/${jobId}/shortlist`, {
      method: "POST",
    });
  },
};

// =============================================================================
// MATCHED JOBS  →  /matched-jobs/*   (candidate)
// MatchedJobs.py: GET /, GET /{id}, POST /{id}/apply
// =============================================================================
export const matchingApi = {
  /**
   * GET /matched-jobs/
   * Returns { total, jobs[] }
   */
  getMatchedJobs(params?: {
    min_match?: number;
    workplace_type?: "Remote" | "Hybrid" | "Onsite";
    page?: number;
    page_size?: number;
  }): Promise<MatchedJobsResponse> {
    const qs = new URLSearchParams();
    if (params?.min_match != null)  qs.set("min_match", String(params.min_match));
    if (params?.workplace_type)     qs.set("workplace_type", params.workplace_type);
    if (params?.page)               qs.set("page", String(params.page));
    if (params?.page_size)          qs.set("page_size", String(params.page_size));

    return request<MatchedJobsResponse>(`/matched-jobs/?${qs.toString()}`);
  },

  /** alias for legacy code */
  getMatches(params?: {
    min_match?: number;
    workplace_type?: "Remote" | "Hybrid" | "Onsite";
    page?: number;
    page_size?: number;
  }): Promise<MatchedJobsResponse> {
    return matchingApi.getMatchedJobs(params);
  },

  /** GET /matched-jobs/{id} */
  getMatchDetail(jobId: number): Promise<MatchedJob> {
    return request<MatchedJob>(`/matched-jobs/${jobId}`);
  },

  /**
   * POST /matched-jobs/{id}/apply
   * Returns ApplyResponse
   */
  applyFromMatch(jobId: number): Promise<ApplyResponse> {
    return request<ApplyResponse>(`/matched-jobs/${jobId}/apply`, {
      method: "POST",
    });
  },
};

// =============================================================================
// CANDIDATE DASHBOARD  →  /dashboard/*
// CandidateDashboard.py: GET /, GET /stats, GET /recommended-jobs,
//                        GET /recent-applications, GET /skills
// =============================================================================
export const candidateDashboardApi = {
  /** GET /dashboard/  — full page in one call */
  getFull(): Promise<CandidateDashboard> {
    return request<CandidateDashboard>("/dashboard/");
  },

  /** GET /dashboard/stats */
  getStats(): Promise<CandidateDashboard["stats"]> {
    return request("/dashboard/stats");
  },

  /** GET /dashboard/recommended-jobs */
  getRecommendedJobs(limit = 10): Promise<CandidateDashboard["recommended_jobs"]> {
    return request(`/dashboard/recommended-jobs?limit=${limit}`);
  },

  /** GET /dashboard/recent-applications */
  getRecentApplications(limit = 5): Promise<CandidateDashboard["recent_applications"]> {
    return request(`/dashboard/recent-applications?limit=${limit}`);
  },

  /** GET /dashboard/skills */
  getSkills(): Promise<CandidateDashboard["skills"]> {
    return request("/dashboard/skills");
  },
};

// =============================================================================
// RECRUITER DASHBOARD  →  /api/v1/dashboard
// recruiterdashboard.py: GET /api/v1/dashboard
// =============================================================================
export const recruiterDashboardApi = {
  /** GET /api/v1/dashboard */
  getDashboard(): Promise<RecruiterDashboard> {
    return request<RecruiterDashboard>("/api/v1/dashboard");
  },
};

// =============================================================================
// MANAGE JOBS  →  /api/v1/manage-jobs/*   (recruiter)
// ManageJobs.py: GET /, POST /, GET /{id}, PUT /{id},
//               PATCH /{id}/status, DELETE /{id}
// =============================================================================
export const manageJobsApi = {
  /** GET /api/v1/manage-jobs */
  list(params?: {
    status?: "active" | "closed" | "draft";
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<RecruiterJobListResponse> {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.search) qs.set("search", params.search);
    if (params?.page)   qs.set("page", String(params.page));
    if (params?.limit)  qs.set("limit", String(params.limit));

    return request<RecruiterJobListResponse>(
      `/api/v1/manage-jobs?${qs.toString()}`
    );
  },

  /** POST /api/v1/manage-jobs */
  create(payload: {
    title: string;
    description: string;
    required_skills: string[];
    min_experience: number;
    location: string;
    job_type: "Remote" | "Hybrid" | "Onsite";
  }): Promise<RecruiterJob> {
    return request<RecruiterJob>("/api/v1/manage-jobs", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  /** GET /api/v1/manage-jobs/{id} */
  getById(jobId: number): Promise<RecruiterJob> {
    return request<RecruiterJob>(`/api/v1/manage-jobs/${jobId}`);
  },

  /** PUT /api/v1/manage-jobs/{id} */
  update(
    jobId: number,
    payload: Partial<{
      title: string;
      description: string;
      required_skills: string[];
      min_experience: number;
      location: string;
      job_type: "Remote" | "Hybrid" | "Onsite";
    }>
  ): Promise<RecruiterJob> {
    return request<RecruiterJob>(`/api/v1/manage-jobs/${jobId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  /**
   * PATCH /api/v1/manage-jobs/{id}/status
   * Use this for Active/Closed/Draft toggles — NOT remove()
   */
  updateStatus(
    jobId: number,
    status: "active" | "closed" | "draft"
  ): Promise<RecruiterJob> {
    return request<RecruiterJob>(`/api/v1/manage-jobs/${jobId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  /**
   * DELETE /api/v1/manage-jobs/{id}
   * Permanently deletes the job — use updateStatus("closed") to close instead
   */
  remove(jobId: number): Promise<void> {
    return request<void>(`/api/v1/manage-jobs/${jobId}`, {
      method: "DELETE",
    });
  },
};

// =============================================================================
// CREATE JOB  →  /api/v1/jobs  POST
// createJob.py: POST /api/v1/jobs
// Note: manageJobsApi.create() uses the same ManageJobs route (POST /manage-jobs).
//       createJobApi points to the dedicated createJob router.
// =============================================================================
export const createJobApi = {
  /** POST /api/v1/jobs */
  create(payload: {
    title: string;
    description: string;
    required_skills: string[];
    min_experience: number;
    location: string;
    job_type: "Remote" | "Hybrid" | "Onsite";
  }): Promise<RecruiterJob> {
    return request<RecruiterJob>("/api/v1/jobs", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};

// =============================================================================
// APPLICANTS  →  /api/v1/applicants/*   (recruiter)
// applicant.py: GET /, GET /{id}, PATCH /{id}/status
// =============================================================================
export const applicantsApi = {
  /** GET /api/v1/applicants */
  list(params?: {
    search?: string;
    status?: "applied" | "shortlisted" | "rejected" | "selected";
    page?: number;
    limit?: number;
  }): Promise<ApplicantListResponse> {
    const qs = new URLSearchParams();
    if (params?.search) qs.set("search", params.search);
    if (params?.status) qs.set("status", params.status);
    if (params?.page)   qs.set("page", String(params.page));
    if (params?.limit)  qs.set("limit", String(params.limit));

    return request<ApplicantListResponse>(
      `/api/v1/applicants?${qs.toString()}`
    );
  },

  /** GET /api/v1/applicants/{id} */
  getById(applicationId: string): Promise<ApplicantRow> {
    return request<ApplicantRow>(`/api/v1/applicants/${applicationId}`);
  },

  /**
   * PATCH /api/v1/applicants/{id}/status
   * Correct path: /{id}/status  (not /status?application_id=)
   */
  updateStatus(
    applicationId: string,
    status: "applied" | "shortlisted" | "rejected" | "selected"
  ): Promise<ApplicantRow> {
    return request<ApplicantRow>(
      `/api/v1/applicants/${applicationId}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }
    );
  },
};

// =============================================================================
// AI MATCH  →  /ai/match
// ai_match.py: POST /ai/match
// =============================================================================
export const aiMatchApi = {
  /** POST /ai/match */
  score(params: {
    candidate_skills: string[];
    job_skills: string[];
    job_title?: string;
  }): Promise<{
    match_percentage: number;
    reasons: string[];
    source: string;
  }> {
    return request("/ai/match", {
      method: "POST",
      body: JSON.stringify(params),
    });
  },
};