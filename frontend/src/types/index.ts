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
  id: string;
  recruiter_id: string;
  recruiter_name: string;
  company: string;
  title: string;
  description: string;
  required_skills: string[];
  min_experience: number;
  location: string;
  job_type: "Remote" | "Hybrid" | "Onsite";
  status: "Active" | "Closed" | "Draft";
  applicants_count: number;
  created_at: string;
}

export interface Application {
  id: string;
  candidate_id: string;
  candidate_name: string;
  candidate_email: string;
  job_id: string;
  job_title: string;
  company: string;
  status: ApplicationStatus;
  match_score: number;
  skills: string[];
  experience_years: number;
  applied_at: string;
}

export type ApplicationStatus = "Applied" | "Shortlisted" | "Rejected" | "Selected";
