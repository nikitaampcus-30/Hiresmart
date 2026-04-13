import { useParams, Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { manageJobsApi, applicantsApi } from "@/services/api";
import { Job, Application, ApplicationStatus } from "@/types";
import SkillTag from "@/components/shared/SkillTag";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Clock,
  Briefcase,
  ArrowLeft,
  Pencil,
  Users,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

export default function RecruiterJobDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [job, setJob] = useState<Job | null>(null);
  const [applicants, setApplicants] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  // ─────────────────────────────────────────────
  // Fetch job + applicants
  // ─────────────────────────────────────────────
  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        const jobData = await manageJobsApi.getById(Number(id));

        const appsRes = await applicantsApi.list();
        const jobApplicants: Application[] = appsRes.applicants
          .filter((a) => a.job_id === id)
          .map((a) => ({
            id: a.id,
            candidate_id: a.candidate_id,
            candidate_name: a.name,
            candidate_email: a.email,
            job_id: a.job_id,
            job_title: a.job_title,
            match_score: a.match_score,
            skills: a.skills,
            experience_years: a.experience_years,
            status:
              a.status.charAt(0).toUpperCase() +
              a.status.slice(1) as ApplicationStatus,
            applied_at: a.applied_at,
            company: "",
          }));

        setJob(jobData);
        setApplicants(jobApplicants);
      } catch {
        toast.error("Failed to load job details");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return <div className="text-center py-20">Loading...</div>;
  }

  if (!job) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-semibold">Job not found</h2>
        <Link
          to="/recruiter/jobs"
          className="text-primary hover:underline text-sm mt-2 inline-block"
        >
          Back to jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <Link
        to="/recruiter/jobs"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to jobs
      </Link>

      {/* Job Card */}
      <div className="bg-card rounded-xl border border-border p-6">
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold">{job.title}</h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-muted">
                {job.status}
              </span>
            </div>

            <p className="text-sm text-muted-foreground flex flex-wrap gap-2">
              <Briefcase className="w-3.5 h-3.5" />
              {job.job_type}
              <MapPin className="w-3.5 h-3.5" />
              {job.location}
            </p>
          </div>

          <div className="flex gap-2">
            <Link to={`/recruiter/jobs/${job.id}/edit`}>
              <Button size="sm" variant="outline">
                <Pencil className="w-4 h-4 mr-1" />
                Edit
              </Button>
            </Link>

            <Button
              size="sm"
              variant="outline"
              className="text-destructive"
              onClick={async () => {
                try {
                  await manageJobsApi.remove(Number(id));
                  toast.success("Job closed");
                  navigate("/recruiter/jobs");
                } catch {
                  toast.error("Failed to close job");
                }
              }}
            >
              <XCircle className="w-4 h-4 mr-1" />
              Close Job
            </Button>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-4">
          {job.description}
        </p>

        <div className="mb-4">
          <h3 className="text-sm font-semibold mb-2">Required Skills</h3>
          <div className="flex flex-wrap gap-1.5">
            {job.required_skills.map((s) => (
              <SkillTag key={s} skill={s} />
            ))}
          </div>
        </div>

        <div className="flex gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {job.min_experience}+ years
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {applicants.length} applicants
          </span>
          <span>Posted {job.created_at}</span>
        </div>
      </div>

      {/* Applicants count */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          Applicants ({applicants.length})
        </h2>

        <Link to={`/recruiter/applicants?job=${job.id}`}>
          <Button size="sm" variant="outline">
            <Users className="w-4 h-4 mr-1" />
            View All Applicants
          </Button>
        </Link>
      </div>
    </div>
  );
}