import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { manageJobsApi } from "@/services/api";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  Plus,
  MapPin,
  Users,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Job } from "@/types";

const STATUS_TABS = ["All", "active", "closed", "draft"] as const;

export default function JobsManagementPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<"All" | "active" | "closed" | "draft">("All");

  // ─────────────────────────────────────────────
  // Fetch recruiter jobs
  // ─────────────────────────────────────────────
  useEffect(() => {
    fetchJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter]);

  const fetchJobs = async () => {
    try {
      const data = await manageJobsApi.list({
        search: search || undefined,
        status: statusFilter === "All" ? undefined : statusFilter,
      });
      setJobs(data.jobs);
    } catch {
      toast.error("Failed to load jobs");
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────────
  // Delete job (convert ID to number ✅)
  // ─────────────────────────────────────────────
  const handleDelete = async (jobId: number) => {
    try {
      await manageJobsApi.remove(jobId);
      setJobs((prev) =>
        prev.filter((j) => Number(j.id) !== jobId)
      );
      toast.success("Job deleted");
    } catch {
      toast.error("Failed to delete job");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Manage Jobs"
        description={`${jobs.length} total jobs`}
      >
        <Link to="/recruiter/jobs/create">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Create Job
          </Button>
        </Link>
      </PageHeader>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search jobs by title or location..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {STATUS_TABS.map((s) => (
            <Button
              key={s}
              size="sm"
              variant={statusFilter === s ? "default" : "outline"}
              onClick={() => setStatusFilter(s)}
            >
              {s === "All"
                ? "All"
                : s.charAt(0).toUpperCase() + s.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {/* Jobs table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="px-4 py-3 text-left text-xs">Job Title</th>
                <th className="px-4 py-3 text-left text-xs hidden md:table-cell">
                  Location
                </th>
                <th className="px-4 py-3 text-left text-xs hidden sm:table-cell">
                  Applicants
                </th>
                <th className="px-4 py-3 text-left text-xs">Status</th>
                <th className="px-4 py-3 text-left text-xs hidden sm:table-cell">
                  Created
                </th>
                <th className="px-4 py-3 text-right text-xs">Actions</th>
              </tr>
            </thead>

            <tbody>
              {jobs.map((job) => (
                <tr
                  key={job.id}
                  className="border-b last:border-0 hover:bg-muted/20"
                >
                  <td className="px-4 py-3 font-medium">
                    {job.title}
                  </td>

                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <MapPin className="w-3 h-3" />
                      {job.location}
                    </span>
                  </td>

                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Users className="w-3 h-3" />
                      {job.applicants_count}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        job.status === "active"
                          ? "bg-success/10 text-success"
                          : job.status === "closed"
                          ? "bg-muted text-muted-foreground"
                          : "bg-warning/10 text-warning"
                      }`}
                    >
                      {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                    </span>
                  </td>

                  <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">
                    {job.created_at}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Link to={`/recruiter/jobs/${job.id}`}>
                        <Button size="icon" variant="ghost">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </Link>

                      <Link to={`/recruiter/jobs/${job.id}/edit`}>
                        <Button size="icon" variant="ghost">
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </Link>

                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-destructive"
                        onClick={() => handleDelete(Number(job.id))}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}

              {!loading && jobs.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-muted-foreground"
                  >
                    No jobs found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
``