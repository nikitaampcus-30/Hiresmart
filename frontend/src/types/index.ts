export type UserRole = "candidate" | "recruiter";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  location?: string;
  bio?: string;
  created_at: string;
}

export interface Resume {
  id: string;
  user_id: string;
  file_name: string;
  file_path: string;
  skills: string[];
  education: Education[];
  experience: Experience[];
  certifications?: string[];
  uploaded_at: string;
}

export interface Education {
  degree: string;
  institution: string;
  year: string;
}

export interface Experience {
  title: string;
  company: string;
  duration: string;
  description: string;
}

export interface Job {
  id: number;
  title: string;
  description: string;
  required_skills: string[];
  min_experience: number;
  location: string;
  job_type: "Remote" | "Hybrid" | "Onsite";
  status: "active" | "closed" | "draft";
  applicants_count: number;
  created_at: string;
  recruiter_id: string;
}

export interface Application {
  id: number;
  job_id: number;
  job_title: string;
  company: string;
  match_percentage: number | null;
  status: ApplicationStatus;
  applied_date: string;
  notes?: string;
}

export type ApplicationStatus =
  | "Applied"
  | "Shortlisted"
  | "Interview"
  | "Selected"
  | "Rejected"
  | "Withdrawn"
  | "Offer";
