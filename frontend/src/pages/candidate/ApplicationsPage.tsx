import { useState, useEffect } from "react";
import { applicationsApi } from "@/services/api";
import { PageHeader } from "@/components/shared/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import MatchBadge from "@/components/shared/MatchBadge";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, ClipboardList, Loader2 } from "lucide-react";
import { ApplicationStatus, Application } from "@/types";
import { toast } from "sonner";

const statuses: (ApplicationStatus | "All")[] = ["All", "Applied", "Shortlisted", "Rejected", "Selected"];

export default function ApplicationsPage() {
  const [filter, setFilter] = useState<ApplicationStatus | "All">("All");
  const [search, setSearch] = useState("");
  const [myApps, setMyApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await applicationsApi.getMyApplications({
          status: filter !== "All" ? filter : undefined,
          q: search || undefined,
        });
        setMyApps(data.applications);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load applications";
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [filter, search]);

  const filtered = myApps.filter((a) => {
    if (filter !== "All" && a.status !== filter) return false;
    if (search && !a.job_title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="My Applications" description={`${myApps.length} total applications`} />

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search applications..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {statuses.map((s) => (
            <Button key={s} variant={filter === s ? "default" : "outline"} size="sm" onClick={() => setFilter(s)}>
              {s}
            </Button>
          ))}
        </div>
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
      ) : filtered.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No applications found" description="Try adjusting your filters or apply to some jobs" />
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Job Title</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden sm:table-cell">Company</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden md:table-cell">Match</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden sm:table-cell">Applied</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((app) => (
                  <tr key={app.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-foreground">{app.job_title}</p>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <p className="text-sm text-muted-foreground">{app.company}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      {app.match_percentage !== null ? <MatchBadge score={app.match_percentage} /> : <span className="text-muted-foreground">N/A</span>}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className="text-sm text-muted-foreground">{app.applied_date}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
