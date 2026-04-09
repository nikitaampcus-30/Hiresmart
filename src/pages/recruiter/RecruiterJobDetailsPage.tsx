import { useParams, Link } from "react-router-dom";
import { mockJobs, mockApplications } from "@/data/mockData";
import SkillTag from "@/components/shared/SkillTag";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Briefcase, ArrowLeft, Pencil, Users, XCircle } from "lucide-react";
import { toast } from "sonner";

export default function RecruiterJobDetailsPage() {
  const { id } = useParams();
  const job = mockJobs.find((j) => j.id === id);

  if (!job) return (
    <div className="text-center py-20">
      <h2 className="text-xl font-semibold text-foreground">Job not found</h2>
      <Link to="/recruiter/jobs" className="text-primary hover:underline text-sm mt-2 inline-block">Back to jobs</Link>
    </div>
  );

  const applicants = mockApplications.filter((a) => a.job_id === job.id);

  return (
    <div className="space-y-6 animate-fade-in">
      <Link to="/recruiter/jobs" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4" /> Back to jobs
      </Link>

      <div className="bg-card rounded-xl border border-border p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold text-foreground">{job.title}</h1>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${job.status === "Active" ? "bg-success/10 text-success" : job.status === "Closed" ? "bg-muted text-muted-foreground" : "bg-warning/10 text-warning"}`}>{job.status}</span>
            </div>
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <Briefcase className="w-3.5 h-3.5" /> {job.company} · <MapPin className="w-3.5 h-3.5" /> {job.location} · {job.job_type}
            </p>
          </div>
          <div className="flex gap-2">
            <Link to={`/recruiter/jobs/${job.id}/edit`}><Button variant="outline" size="sm" className="gap-1.5"><Pencil className="w-3.5 h-3.5" /> Edit</Button></Link>
            <Button variant="outline" size="sm" className="gap-1.5 text-destructive" onClick={() => toast.success("Job closed")}><XCircle className="w-3.5 h-3.5" /> Close Job</Button>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-4">{job.description}</p>

        <div className="mb-4">
          <h3 className="text-sm font-semibold text-foreground mb-2">Required Skills</h3>
          <div className="flex flex-wrap gap-1.5">{job.required_skills.map((s) => <SkillTag key={s} skill={s} />)}</div>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {job.min_experience}+ years</span>
          <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {applicants.length} applicants</span>
          <span>Posted {job.created_at}</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Applicants ({applicants.length})</h2>
        <Link to={`/recruiter/applicants?job=${job.id}`}><Button variant="outline" size="sm" className="gap-1.5"><Users className="w-3.5 h-3.5" /> View All Applicants</Button></Link>
      </div>
    </div>
  );
}
