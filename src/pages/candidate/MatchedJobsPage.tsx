import { Link } from "react-router-dom";
import { mockJobs, matchScores, matchReasons } from "@/data/mockData";
import { PageHeader } from "@/components/shared/PageHeader";
import MatchBadge from "@/components/shared/MatchBadge";
import SkillTag from "@/components/shared/SkillTag";
import { Button } from "@/components/ui/button";
import { MapPin, CheckCircle2 } from "lucide-react";

export default function MatchedJobsPage() {
  const jobs = mockJobs
    .filter((j) => j.status === "Active")
    .map((j) => ({ ...j, score: matchScores[j.id] || 0 }))
    .sort((a, b) => b.score - a.score);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Matched Jobs" description="Jobs ranked by how well they match your profile" />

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
              <MatchBadge score={job.score} />
            </div>

            {/* Match reasons */}
            <div className="flex flex-wrap gap-2 mb-3">
              {(matchReasons[job.id] || []).map((r) => (
                <span key={r} className="inline-flex items-center gap-1 text-xs text-success">
                  <CheckCircle2 className="w-3 h-3" /> {r}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 mb-3">
              {job.required_skills.map((s) => <SkillTag key={s} skill={s} />)}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{job.min_experience}+ years · {job.job_type}</span>
              <Link to={`/candidate/jobs/${job.id}`}><Button size="sm">View & Apply</Button></Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
