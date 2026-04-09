import { useState } from "react";
import { Link } from "react-router-dom";
import { mockJobs, matchScores } from "@/data/mockData";
import { PageHeader } from "@/components/shared/PageHeader";
import MatchBadge from "@/components/shared/MatchBadge";
import SkillTag from "@/components/shared/SkillTag";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Bookmark, Clock } from "lucide-react";
import { toast } from "sonner";

export default function BrowseJobsPage() {
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("");

  const activeJobs = mockJobs.filter((j) => j.status === "Active");
  const filtered = activeJobs.filter((j) => {
    const s = search.toLowerCase();
    const matchSearch = !s || j.title.toLowerCase().includes(s) || j.required_skills.some((sk) => sk.toLowerCase().includes(s));
    const matchLoc = !locationFilter || j.location.toLowerCase().includes(locationFilter.toLowerCase());
    return matchSearch && matchLoc;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Browse Jobs" description={`${filtered.length} jobs available`} />

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by title or skill..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="relative sm:w-48">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Location..." className="pl-9" value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((job) => (
          <div key={job.id} className="bg-card rounded-xl border border-border p-5 hover:shadow-card transition-shadow">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Link to={`/candidate/jobs/${job.id}`} className="text-base font-semibold text-foreground hover:text-primary transition-colors">{job.title}</Link>
                  <MatchBadge score={matchScores[job.id] || 0} />
                </div>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  {job.company} · <MapPin className="w-3 h-3" /> {job.location} · {job.job_type}
                </p>
                <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{job.description}</p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {job.required_skills.map((s) => <SkillTag key={s} skill={s} />)}
                </div>
                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {job.min_experience}+ years · Posted {job.created_at}
                </p>
              </div>
              <div className="flex sm:flex-col items-center gap-2 sm:shrink-0">
                <Link to={`/candidate/jobs/${job.id}`}>
                  <Button size="sm">Apply</Button>
                </Link>
                <Button variant="ghost" size="icon" className="text-muted-foreground" onClick={() => toast.success("Job saved!")}>
                  <Bookmark className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
