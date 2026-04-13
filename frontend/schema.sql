import psycopg

schema_sql = """
CREATE TYPE user_role AS ENUM ('candidate', 'recruiter');
CREATE TYPE job_type AS ENUM ('Remote', 'Hybrid', 'Onsite');
CREATE TYPE job_status AS ENUM ('Active', 'Closed', 'Draft');
CREATE TYPE application_status AS ENUM ('Applied', 'Shortlisted', 'Rejected', 'Selected');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT,
  role user_role NOT NULL,
  avatar TEXT,
  phone TEXT,
  location TEXT,
  bio TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  summary TEXT,
  uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE resume_skills (
  resume_id UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
  skill TEXT NOT NULL,
  PRIMARY KEY (resume_id, skill)
);

CREATE TABLE resume_educations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_id UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
  degree TEXT NOT NULL,
  institution TEXT NOT NULL,
  year TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE resume_experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_id UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  duration TEXT NOT NULL,
  description TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE resume_certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_id UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
  certification TEXT NOT NULL,
  issuer TEXT,
  year TEXT
);

CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recruiter_id UUID REFERENCES users(id) ON DELETE SET NULL,
  company TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  min_experience INT NOT NULL DEFAULT 0,
  location TEXT NOT NULL,
  job_type job_type NOT NULL DEFAULT 'Remote',
  status job_status NOT NULL DEFAULT 'Draft',
  applicants_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE job_required_skills (
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  skill TEXT NOT NULL,
  PRIMARY KEY (job_id, skill)
);

CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  status application_status NOT NULL DEFAULT 'Applied',
  match_score INT,
  experience_years INT,
  applied_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (candidate_id, job_id)
);

CREATE TABLE application_skills (
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  skill TEXT NOT NULL,
  PRIMARY KEY (application_id, skill)
);

CREATE TABLE job_match_reasons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  reason TEXT NOT NULL
);

CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_resumes_user_id ON resumes(user_id);
CREATE INDEX idx_jobs_recruiter_id ON jobs(recruiter_id);
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_applications_candidate_id ON applications(candidate_id);
CREATE INDEX idx_applications_job_id ON applications(job_id);
CREATE INDEX idx_resume_skills_skill ON resume_skills(skill);
CREATE INDEX idx_job_required_skills_skill ON job_required_skills(skill);
CREATE INDEX idx_application_skills_skill ON application_skills(skill);
"""

conn = psycopg.connect(
    "dbname=your_db user=your_user password=your_password host=localhost port=5432"
)

with conn:
    with conn.cursor() as cur:
        cur.execute(schema_sql)

print("Schema created successfully!")