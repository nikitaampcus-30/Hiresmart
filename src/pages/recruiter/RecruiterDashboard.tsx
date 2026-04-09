import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { mockJobs, mockApplications } from "@/data/mockData";
import MetricCard from "@/components/shared/MetricCard";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Briefcase, CheckCircle2, Users, Star, Plus, ClipboardList, MapPin } from "lucide-react";

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const activeJobs = mockJobs.filter((j) => j.status === "Active");
  const recentApps = mockApplications.slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="gradient-hero rounded-xl p-6 border border-border">
        <h1 className="text-2xl font-bold text-foreground">Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
        <p className="text-sm text-muted-foreground mt-1">Here's your recruitment overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Jobs" value={mockJobs.length} icon={Briefcase} />
        <MetricCard title="Active Jobs" value={activeJobs.length} icon={CheckCircle2} />
        <MetricCard title="Total Applicants" value={mockApplications.length} icon={Users} />
        <MetricCard title="Shortlisted" value={mockApplications.filter((a) => a.status === "Shortlisted").length} icon={Star} />
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <Link to="/recruiter/jobs/create"><Button variant="outline" className="w-full gap-2 h-12 justify-start"><Plus className="w-4 h-4" /> Create Job</Button></Link>
        <Link to="/recruiter/jobs"><Button variant="outline" className="w-full gap-2 h-12 justify-start"><Briefcase className="w-4 h-4" /> Manage Jobs</Button></Link>
        <Link to="/recruiter/applicants"><Button variant="outline" className="w-full gap-2 h-12 justify-start"><Users className="w-4 h-4" /> View Applicants</Button></Link>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Recent Jobs</h2>
            <Link to="/recruiter/jobs" className="text-sm text-primary hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {mockJobs.slice(0, 4).map((job) => (
              <Link key={job.id} to={`/recruiter/jobs/${job.id}`} className="flex items-center justify-between p-3 rounded-lg border border-border hover:shadow-soft transition-shadow">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-foreground truncate">{job.title}</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" /> {job.location} · {job.applicants_count} applicants</p>
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${job.status === "Active" ? "bg-success/10 text-success" : job.status === "Closed" ? "bg-muted text-muted-foreground" : "bg-warning/10 text-warning"}`}>
                  {job.status}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Recent Applicants</h2>
            <Link to="/recruiter/applicants" className="text-sm text-primary hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {recentApps.map((app) => (
              <div key={app.id} className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-foreground truncate">{app.candidate_name}</h3>
                  <p className="text-xs text-muted-foreground">{app.job_title} · {app.match_score}% match</p>
                </div>
                <StatusBadge status={app.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
