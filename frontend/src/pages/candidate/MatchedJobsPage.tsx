import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { matchingApi } from "@/services/api";
import { PageHeader } from "@/components/shared/PageHeader";
import MatchBadge from "@/components/shared/MatchBadge";
import SkillTag from "@/components/shared/SkillTag";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { MapPin, CheckCircle2, Loader2, Target } from "lucide-react";
import { toast } from "sonner";

export default function MatchedJobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMatchedJobs = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await matchingApi.getMatchedJobs();
        setJobs(data.jobs);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load matched jobs";
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchMatchedJobs();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Matched Jobs" description="Jobs ranked by how well they match your profile" />

      {error && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState icon={Target} title="No matched jobs found" description="Upload your resume to get personalized job matches" />
      ) : (
        <div className="space-y-4">
          {jobs.map((job, i) => (
            <div key={job.id} className={`bg-card rounded-xl border p-5 hover:shadow-card transition-shadow ${i === 0 ? "border-primary/30 ring-1 ring-primary/10" : "border-border"}`}>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Link to={`/candidate/jobs/${job.id}`} className="text-base font-semibold text-foreground hover:text-primary">{job.title}</Link>
                    {i === 0 && <span className="text-xs font-medium text-primary bg-secondary px-2 py-0.5 rounded-full">Top Match</span>}
                  </div>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                    {job.company} · <MapPin className="w-3 h-3" /> {job.location}
                  </p>
                </div>
                <MatchBadge score={job.match_percentage} />
              </div>

              {/* Match reasons */}
              <div className="flex flex-wrap gap-2 mb-3">
                {(job.matched_skill_names || []).map((skill: string) => (
                  <span key={skill} className="inline-flex items-center gap-1 text-xs text-success">
                    <CheckCircle2 className="w-3 h-3" /> {skill}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5 mb-3">
                {job.required_skills.map((s: string) => <SkillTag key={s} skill={s} />)}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{job.min_experience}+ years · {job.job_type}</span>
                <Link to={`/candidate/jobs/${job.id}`}><Button size="sm">View & Apply</Button></Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
