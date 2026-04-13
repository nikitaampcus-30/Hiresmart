import { useState, useEffect } from "react";
import { applicantsApi } from "@/services/api";
import { PageHeader } from "@/components/shared/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import MatchBadge from "@/components/shared/MatchBadge";
import SkillTag from "@/components/shared/SkillTag";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Users, FileText, X } from "lucide-react";
import { ApplicationStatus, Application } from "@/types";
import { toast } from "sonner";

const statuses: (ApplicationStatus | "All")[] = [
  "All",
  "Applied",
  "Shortlisted",
  "Rejected",
  "Selected",
];

export default function ApplicantsPage() {
  const [filter, setFilter] = useState<ApplicationStatus | "All">("All");
  const [search, setSearch] = useState("");
  const [apps, setApps] = useState<Application[]>([]);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);

  // ─────────────────────────────────────────────
  // Fetch applicants (recruiter)
  // ─────────────────────────────────────────────
  const fetchApplicants = async () => {
    try {
      const res = await applicantsApi.list({
        search: search || undefined,
        status:
          filter === "All"
            ? undefined
            : filter.toLowerCase() as
                | "applied"
                | "shortlisted"
                | "rejected"
                | "selected",
      });

      // Map backend → frontend Application type
      const mapped: Application[] = res.applicants.map((a) => ({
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

      setApps(mapped);
    } catch {
      toast.error("Failed to load applications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, search]);

  // ─────────────────────────────────────────────
  // Status update
  // ─────────────────────────────────────────────
  const updateStatus = async (
    applicationId: string,
    status: ApplicationStatus
  ) => {
    try {
      await applicantsApi.updateStatus(
        applicationId,
        status.toLowerCase() as
          | "applied"
          | "shortlisted"
          | "rejected"
          | "selected"
      );

      setApps((prev) =>
        prev.map((a) =>
          a.id === applicationId ? { ...a, status } : a
        )
      );

      if (selectedApp?.id === applicationId) {
        setSelectedApp({ ...selectedApp, status });
      }

      toast.success(`Status updated to ${status}`);
    } catch {
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Applicants"
        description={`${apps.length} total applicants`}
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or job..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {statuses.map((s) => (
            <Button
              key={s}
              size="sm"
              variant={filter === s ? "default" : "outline"}
              onClick={() => setFilter(s)}
            >
              {s}
            </Button>
          ))}
        </div>
      </div>

      {/* Content */}
      {apps.length === 0 && !loading ? (
        <EmptyState
          icon={Users}
          title="No applicants found"
          description="Try adjusting your filters"
        />
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="px-4 py-3 text-left text-xs">Candidate</th>
                <th className="px-4 py-3 text-left text-xs hidden md:table-cell">
                  Job
                </th>
                <th className="px-4 py-3 text-left text-xs hidden sm:table-cell">
                  Match
                </th>
                <th className="px-4 py-3 text-left text-xs hidden lg:table-cell">
                  Skills
                </th>
                <th className="px-4 py-3 text-left text-xs">Status</th>
                <th className="px-4 py-3 text-right text-xs">Actions</th>
              </tr>
            </thead>

            <tbody>
              {apps.map((app) => (
                <tr key={app.id} className="border-b last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-medium">{app.candidate_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {app.candidate_email}
                    </p>
                  </td>

                  <td className="px-4 py-3 hidden md:table-cell">
                    {app.job_title}
                  </td>

                  <td className="px-4 py-3 hidden sm:table-cell">
                    <MatchBadge score={app.match_score} />
                  </td>

                  <td className="px-4 py-3 hidden lg:table-cell">
                    <div className="flex gap-1 flex-wrap">
                      {app.skills.slice(0, 3).map((s) => (
                        <SkillTag key={s} skill={s} />
                      ))}
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <StatusBadge status={app.status} />
                  </td>

                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setSelectedApp(app)}
                      >
                        <FileText className="w-4 h-4" />
                      </Button>

                      <select
                        className="border rounded px-2 py-1 text-xs"
                        value={app.status}
                        onChange={(e) =>
                          updateStatus(
                            app.id,
                            e.target.value as ApplicationStatus
                          )
                        }
                      >
                        {["Applied", "Shortlisted", "Rejected", "Selected"].map(
                          (s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Drawer */}
      {selectedApp && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setSelectedApp(null)}
          />
          <div className="absolute right-0 top-0 h-full w-full max-w-lg bg-card border-l p-6">
            <div className="flex justify-between mb-4">
              <h2 className="font-semibold">Candidate Details</h2>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setSelectedApp(null)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            <h3 className="text-lg font-bold">
              {selectedApp.candidate_name}
            </h3>
            <p className="text-sm text-muted-foreground">
              {selectedApp.candidate_email}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}