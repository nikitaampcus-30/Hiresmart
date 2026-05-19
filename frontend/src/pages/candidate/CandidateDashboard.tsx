import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { applicationsApi, matchingApi, resumeApi } from "@/services/api";

import MetricCard from "@/components/shared/MetricCard";
import MatchBadge from "@/components/shared/MatchBadge";
import StatusBadge from "@/components/shared/StatusBadge";
import SkillTag from "@/components/shared/SkillTag";

import { Button } from "@/components/ui/button";
import {
  ClipboardList,
  Star,
  Target,
  Shield,
  Upload,
  Search,
  Sparkles,
  MapPin,
  Loader2,
} from "lucide-react";

import { toast } from "sonner";
import { Application } from "@/types";

export default function CandidateDashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    applications: 0,
    shortlisted: 0,
    matched_jobs: 0,
    profile_strength: 85,
  });

  const [topJobs, setTopJobs] = useState<any[]>([]);
  const [myApps, setMyApps] = useState<any[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [appData, matchedData, resumeData] = await Promise.all([
          applicationsApi.getMyApplications(),
          matchingApi.getMatchedJobs({ page: 1, limit: 3 }),
          resumeApi.get(),
        ]);

        // Applications
        setMyApps(appData.applications);

        // Matched jobs
        setTopJobs(matchedData.jobs);

        // Skills from resume
        if (resumeData?.skills) {
          setSkills(resumeData.skills);
        }

        // FIX: safe status matching (case insensitive)
        const shortlisted = appData.filter(
          (a) => a.status?.toLowerCase() === "shortlisted"
        ).length;

        setStats({
          applications: appData.length,
          shortlisted,
          matched_jobs: (matchedData as any)?.total || 0,
          profile_strength: 85,
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to load dashboard";
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome */}
      <div className="gradient-hero rounded-xl p-6 border border-border">
        <h1 className="text-2xl font-bold text-foreground">
          Welcome back, {user?.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Here's what's happening with your job search
        </p>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          {/* Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="Applications"
              value={stats.applications}
              icon={ClipboardList}
            />
            <MetricCard
              title="Shortlisted"
              value={stats.shortlisted}
              icon={Star}
            />
            <MetricCard
              title="Matched Jobs"
              value={stats.matched_jobs}
              icon={Target}
            />
            <MetricCard
              title="Profile Strength"
              value={`${stats.profile_strength}%`}
              icon={Shield}
            />
          </div>

          {/* Quick actions */}
          <div className="grid sm:grid-cols-3 gap-3">
            <Link to="/candidate/resume">
              <Button
                variant="outline"
                className="w-full gap-2 h-12 justify-start"
              >
                <Upload className="w-4 h-4" />
                Upload Resume
              </Button>
            </Link>

            <Link to="/candidate/jobs">
              <Button
                variant="outline"
                className="w-full gap-2 h-12 justify-start"
              >
                <Search className="w-4 h-4" />
                Browse Jobs
              </Button>
            </Link>

            <Link to="/candidate/matched">
              <Button
                variant="outline"
                className="w-full gap-2 h-12 justify-start"
              >
                <Sparkles className="w-4 h-4" />
                Matched Jobs
              </Button>
            </Link>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Recommended jobs */}
            <div className="bg-card rounded-xl border border-border p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">
                  Recommended Jobs
                </h2>
                <Link
                  to="/candidate/matched"
                  className="text-sm text-primary hover:underline"
                >
                  View all
                </Link>
              </div>

              <div className="space-y-3">
                {topJobs.map((job) => (
                  <Link
                    key={job.id}
                    to={`/candidate/jobs/${job.id}`}
                    className="block p-3 rounded-lg border border-border hover:shadow-soft transition-shadow"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-foreground truncate">
                          {job.title}
                        </h3>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" />
                          {job.company} · {job.location}
                        </p>
                      </div>

                      <MatchBadge
                        score={job.match_percentage || 0}
                      />
                    </div>

                    <div className="flex flex-wrap gap-1 mt-2">
                      {(job.required_skills || [])
                        .slice(0, 3)
                        .map((s: string) => (
                          <SkillTag key={s} skill={s} />
                        ))}
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Recent applications */}
            <div className="bg-card rounded-xl border border-border p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">
                  Recent Applications
                </h2>
                <Link
                  to="/candidate/applications"
                  className="text-sm text-primary hover:underline"
                >
                  View all
                </Link>
              </div>

              <div className="space-y-3">
                {myApps.slice(0, 4).map((app) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border"
                  >
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-foreground truncate">
                        {app.job_title}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {app.company} · {app.applied_date}
                      </p>
                    </div>

                    <StatusBadge status={app.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="bg-card rounded-xl border border-border p-5">
            <h2 className="text-lg font-semibold text-foreground mb-3">
              Your Skills
            </h2>

            <div className="flex flex-wrap gap-2">
              {skills.length > 0 ? (
                skills.map((s) => <SkillTag key={s} skill={s} />)
              ) : (
                <p className="text-sm text-muted-foreground">
                  Upload your resume to see your skills
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}