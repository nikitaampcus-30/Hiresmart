import { useParams, Link } from "react-router-dom";
import { mockJobs, matchScores, matchReasons } from "@/data/mockData";
import MatchBadge from "@/components/shared/MatchBadge";
import SkillTag from "@/components/shared/SkillTag";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Briefcase, ArrowLeft, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function JobDetailsPage() {
  const { id } = useParams();
  const job = mockJobs.find((j) => j.id === id);

  if (!job) return (
    <div className="text-center py-20">
      <h2 className="text-xl font-semibold text-foreground">Job not found</h2>
      <Link to="/candidate/jobs" className="text-primary hover:underline text-sm mt-2 inline-block">Back to jobs</Link>
    </div>
  );

  const score = matchScores[job.id] || 0;
  const reasons = matchReasons[job.id] || [];
  const similar = mockJobs.filter((j) => j.id !== job.id && j.status === "Active").slice(0, 2);

  return (
    <div className="space-y-6 animate-fade-in">
      <Link to="/candidate/jobs" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4" /> Back to jobs
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h1 className="text-2xl font-bold text-foreground">{job.title}</h1>
                <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                  <Briefcase className="w-3.5 h-3.5" /> {job.company} · <MapPin className="w-3.5 h-3.5" /> {job.location} · {job.job_type}
                </p>
              </div>
              <MatchBadge score={score} />
            </div>

            <div className="prose prose-sm max-w-none text-muted-foreground">
              <p>{job.description}</p>
            </div>

            <div className="mt-5">
              <h3 className="text-sm font-semibold text-foreground mb-2">Required Skills</h3>
              <div className="flex flex-wrap gap-1.5">
                {job.required_skills.map((s) => <SkillTag key={s} skill={s} />)}
              </div>
            </div>

            <div className="flex items-center gap-4 mt-5 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {job.min_experience}+ years</span>
              <span>Posted {job.created_at}</span>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-card rounded-xl border border-border p-5 sticky top-20">
            <Button className="w-full mb-3" onClick={() => toast.success("Application submitted!")}>Apply Now</Button>
            <Button variant="outline" className="w-full" onClick={() => toast.success("Job saved!")}>Save Job</Button>

            {reasons.length > 0 && (
              <div className="mt-5 pt-5 border-t border-border">
                <h3 className="text-sm font-semibold text-foreground mb-2">Why this matches you</h3>
                <div className="space-y-1.5">
                  {reasons.map((r) => (
                    <span key={r} className="flex items-center gap-1.5 text-xs text-success">
                      <CheckCircle2 className="w-3 h-3" /> {r}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 pt-5 border-t border-border">
              <h3 className="text-sm font-semibold text-foreground mb-1">Posted by</h3>
              <p className="text-sm text-muted-foreground">{job.recruiter_name}</p>
              <p className="text-xs text-muted-foreground">{job.company}</p>
            </div>
          </div>

          {/* Similar */}
          {similar.length > 0 && (
            <div className="bg-card rounded-xl border border-border p-5">
              <h3 className="text-sm font-semibold text-foreground mb-3">Similar Jobs</h3>
              <div className="space-y-2.5">
                {similar.map((j) => (
                  <Link key={j.id} to={`/candidate/jobs/${j.id}`} className="block p-3 rounded-lg border border-border hover:shadow-soft transition-shadow">
                    <p className="text-sm font-medium text-foreground">{j.title}</p>
                    <p className="text-xs text-muted-foreground">{j.company} · {j.location}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
