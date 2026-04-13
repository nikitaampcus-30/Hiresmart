import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { recruiterDashboardApi } from "@/services/api";
import MetricCard from "@/components/shared/MetricCard";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Briefcase,
  CheckCircle2,
  Users,
  Star,
  Plus,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { ApplicationStatus } from "@/types";

// ─────────────────────────────────────────────
// Backend‑aligned dashboard type
// (DO NOT use unions here – backend owns values)
// ─────────────────────────────────────────────
type DashboardData = {
  recruiter_name: string;
  stats: {
    total_jobs: number;
    active_jobs: number;
    total_applicants: number;
    shortlisted: number;
  };
  recent_jobs: {
    id: number;
    title: string;
    location: string;
    workplace_type: string;
    applicants_count: number;
    created_at: string;
    status: string;
  }[];
  recent_applicants: {
    application_id: number;
    candidate_name: string;
    job_title: string;
    status: string;
    applied_at: string;
  }[];
};

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  // ─────────────────────────────────────────────
  // Fetch recruiter dashboard (single API call)
  // ─────────────────────────────────────────────
  useEffect(() => {
    recruiterDashboardApi
      .getDashboard()
      .then((data) => setDashboard(data))
      .catch(() => toast.error("Failed to load recruiter dashboard"))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !dashboard) return null;

  const { stats, recent_jobs, recent_applicants } = dashboard;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="gradient-hero rounded-xl p-6 border border-border">
        <h1 className="text-2xl font-bold text-foreground">
          Welcome back, {user?.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Here's your recruitment overview
        </p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Jobs" value={stats.total_jobs} icon={Briefcase} />
        <MetricCard
          title="Active Jobs"
          value={stats.active_jobs}
          icon={CheckCircle2}
        />
        <MetricCard
          title="Total Applicants"
          value={stats.total_applicants}
          icon={Users}
        />
        <MetricCard
          title="Shortlisted"
          value={stats.shortlisted}
          icon={Star}
        />
      </div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-3 gap-3">
        <Link to="/recruiter/jobs/create">
          <Button variant="outline" className="w-full gap-2 h-12 justify-start">
            <Plus className="w-4 h-4" />
            Create Job
          </Button>
        </Link>

        <Link to="/recruiter/jobs">
          <Button variant="outline" className="w-full gap-2 h-12 justify-start">
            <Briefcase className="w-4 h-4" />
            Manage Jobs
          </Button>
        </Link>

        <Link to="/recruiter/applicants">
          <Button variant="outline" className="w-full gap-2 h-12 justify-start">
            <Users className="w-4 h-4" />
            View Applicants
          </Button>
        </Link>
      </div>

      {/* Lists */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Jobs */}
        <div className="bg-card rounded-xl border border-border p-5">
          <div className="flex justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent Jobs</h2>
            <Link to="/recruiter/jobs" className="text-sm text-primary">
              View all
            </Link>
          </div>

          <div className="space-y-3">
            {recent_jobs.map((job) => (
              <Link
                key={job.id}
                to={`/recruiter/jobs/${job.id}`}
                className="flex justify-between p-3 border rounded-lg hover:shadow-soft"
              >
                <div>
                  <h3 className="text-sm font-semibold">{job.title}</h3>
                  <p className="text-xs text-muted-foreground flex gap-1 items-center">
                    <MapPin className="w-3 h-3" />
                    {job.location} · {job.applicants_count} applicants
                  </p>
                </div>

                <span className="text-xs px-2 py-1 rounded bg-muted">
                  {job.status}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Applicants */}
        <div className="bg-card rounded-xl border border-border p-5">
          <div className="flex justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent Applicants</h2>
            <Link to="/recruiter/applicants" className="text-sm text-primary">
              View all
            </Link>
          </div>

          <div className="space-y-3">
            {recent_applicants.map((app) => (
              <div
                key={app.application_id}
                className="flex justify-between p-3 border rounded-lg"
              >
                <div>
                  <h3 className="text-sm font-semibold">
                    {app.candidate_name}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {app.job_title}
                  </p>
                </div>

                {/* ✅ Explicit cast at UI boundary */}
                <StatusBadge status={app.status as ApplicationStatus} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}