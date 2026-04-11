/**
 * HireSmart API Service Layer
 * 
 * Currently uses mock data. To connect to your FastAPI backend:
 * 1. Set USE_MOCK = false
 * 2. Set API_BASE_URL to your FastAPI server URL
 * 3. All functions will automatically switch to real API calls
 */

import { User, Resume, Job, Application, ApplicationStatus } from "@/types";
import {
  mockCandidateUser,
  mockRecruiterUser,
  mockResume,
  mockJobs,
  mockApplications,
  matchScores,
  matchReasons,
} from "@/data/mockData";

// ─── Configuration ───────────────────────────────────────────
const USE_MOCK = true;
const API_BASE_URL = "http://localhost:8000/api/v1";

// ─── HTTP Helper ─────────────────────────────────────────────
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(error.detail || "Request failed");
  }
  return res.json();
}

// ─── Auth ────────────────────────────────────────────────────
export const authApi = {
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    if (USE_MOCK) {
      const user = email.includes("recruiter") ? mockRecruiterUser : mockCandidateUser;
      return { user, token: "mock-jwt-token" };
    }
    return request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  async register(data: { name: string; email: string; password: string; role: string }): Promise<{ user: User; token: string }> {
    if (USE_MOCK) {
      const user: User = {
        id: "new-user",
        name: data.name,
        email: data.email,
        role: data.role as "candidate" | "recruiter",
        created_at: new Date().toISOString(),
      };
      return { user, token: "mock-jwt-token" };
    }
    return request("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async getProfile(): Promise<User> {
    if (USE_MOCK) return mockCandidateUser;
    return request("/users/me");
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    if (USE_MOCK) return { ...mockCandidateUser, ...data };
    return request("/users/me", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },
};

// ─── Resume ──────────────────────────────────────────────────
export const resumeApi = {
  async getResume(userId: string): Promise<Resume | null> {
    if (USE_MOCK) return userId === "c1" ? mockResume : null;
    return request(`/resumes/${userId}`);
  },

  async uploadResume(file: File): Promise<Resume> {
    if (USE_MOCK) {
      return { ...mockResume, file_name: file.name, uploaded_at: new Date().toISOString() };
    }
    const formData = new FormData();
    formData.append("file", file);
    const token = localStorage.getItem("token");
    const res = await fetch(`${API_BASE_URL}/resumes/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    if (!res.ok) throw new Error("Upload failed");
    return res.json();
  },

  async deleteResume(resumeId: string): Promise<void> {
    if (USE_MOCK) return;
    await request(`/resumes/${resumeId}`, { method: "DELETE" });
  },
};

// ─── Jobs ────────────────────────────────────────────────────
export const jobsApi = {
  async getAll(filters?: { search?: string; location?: string; status?: string }): Promise<Job[]> {
    if (USE_MOCK) {
      let jobs = [...mockJobs];
      if (filters?.search) {
        const s = filters.search.toLowerCase();
        jobs = jobs.filter(j => j.title.toLowerCase().includes(s) || j.required_skills.some(sk => sk.toLowerCase().includes(s)));
      }
      if (filters?.location) {
        jobs = jobs.filter(j => j.location.toLowerCase().includes(filters.location!.toLowerCase()));
      }
      if (filters?.status) {
        jobs = jobs.filter(j => j.status === filters.status);
      }
      return jobs;
    }
    const params = new URLSearchParams();
    if (filters?.search) params.set("search", filters.search);
    if (filters?.location) params.set("location", filters.location);
    if (filters?.status) params.set("status", filters.status);
    return request(`/jobs?${params}`);
  },

  async getById(jobId: string): Promise<Job> {
    if (USE_MOCK) {
      const job = mockJobs.find(j => j.id === jobId);
      if (!job) throw new Error("Job not found");
      return job;
    }
    return request(`/jobs/${jobId}`);
  },

  async create(data: Omit<Job, "id" | "recruiter_id" | "recruiter_name" | "applicants_count" | "created_at">): Promise<Job> {
    if (USE_MOCK) {
      return {
        ...data,
        id: `j${Date.now()}`,
        recruiter_id: "r1",
        recruiter_name: "Sarah Chen",
        applicants_count: 0,
        created_at: new Date().toISOString().split("T")[0],
      };
    }
    return request("/jobs", { method: "POST", body: JSON.stringify(data) });
  },

  async update(jobId: string, data: Partial<Job>): Promise<Job> {
    if (USE_MOCK) {
      const job = mockJobs.find(j => j.id === jobId);
      if (!job) throw new Error("Job not found");
      return { ...job, ...data };
    }
    return request(`/jobs/${jobId}`, { method: "PUT", body: JSON.stringify(data) });
  },

  async delete(jobId: string): Promise<void> {
    if (USE_MOCK) return;
    await request(`/jobs/${jobId}`, { method: "DELETE" });
  },

  async getRecruiterJobs(recruiterId: string): Promise<Job[]> {
    if (USE_MOCK) return mockJobs.filter(j => j.recruiter_id === recruiterId);
    return request(`/jobs?recruiter_id=${recruiterId}`);
  },
};

// ─── Matching ────────────────────────────────────────────────
export const matchingApi = {
  async getMatchedJobs(): Promise<(Job & { score: number; reasons: string[] })[]> {
    if (USE_MOCK) {
      return mockJobs
        .filter(j => j.status === "Active")
        .map(j => ({
          ...j,
          score: matchScores[j.id] || 0,
          reasons: matchReasons[j.id] || [],
        }))
        .sort((a, b) => b.score - a.score);
    }
    return request("/matching/jobs");
  },

  async getMatchScore(jobId: string): Promise<{ score: number; reasons: string[] }> {
    if (USE_MOCK) {
      return {
        score: matchScores[jobId] || 0,
        reasons: matchReasons[jobId] || [],
      };
    }
    return request(`/matching/score/${jobId}`);
  },
};

// ─── Applications ────────────────────────────────────────────
export const applicationsApi = {
  async getByCandidate(candidateId: string): Promise<Application[]> {
    if (USE_MOCK) return mockApplications.filter(a => a.candidate_id === candidateId);
    return request(`/applications?candidate_id=${candidateId}`);
  },

  async getByJob(jobId: string): Promise<Application[]> {
    if (USE_MOCK) return mockApplications.filter(a => a.job_id === jobId);
    return request(`/applications?job_id=${jobId}`);
  },

  async apply(jobId: string): Promise<Application> {
    if (USE_MOCK) {
      const job = mockJobs.find(j => j.id === jobId)!;
      return {
        id: `a${Date.now()}`,
        candidate_id: "c1",
        candidate_name: "Alex Johnson",
        candidate_email: "alex.johnson@email.com",
        job_id: jobId,
        job_title: job.title,
        company: job.company,
        status: "Applied",
        match_score: matchScores[jobId] || 0,
        skills: mockResume.skills.filter(s => job.required_skills.includes(s)),
        experience_years: 4,
        applied_at: new Date().toISOString().split("T")[0],
      };
    }
    return request("/applications", { method: "POST", body: JSON.stringify({ job_id: jobId }) });
  },

  async updateStatus(applicationId: string, status: ApplicationStatus): Promise<Application> {
    if (USE_MOCK) {
      const app = mockApplications.find(a => a.id === applicationId);
      if (!app) throw new Error("Application not found");
      return { ...app, status };
    }
    return request(`/applications/${applicationId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  async getAllForRecruiter(): Promise<Application[]> {
    if (USE_MOCK) return mockApplications;
    return request("/applications/recruiter");
  },
};
