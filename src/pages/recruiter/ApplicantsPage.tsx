import { useState } from "react";
import { mockApplications, mockResume } from "@/data/mockData";
import { PageHeader } from "@/components/shared/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import MatchBadge from "@/components/shared/MatchBadge";
import SkillTag from "@/components/shared/SkillTag";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Users, Eye, FileText, X } from "lucide-react";
import { ApplicationStatus, Application } from "@/types";
import { toast } from "sonner";

const statuses: (ApplicationStatus | "All")[] = ["All", "Applied", "Shortlisted", "Rejected", "Selected"];

export default function ApplicantsPage() {
  const [filter, setFilter] = useState<ApplicationStatus | "All">("All");
  const [search, setSearch] = useState("");
  const [apps, setApps] = useState<Application[]>(mockApplications);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);

  const filtered = apps.filter((a) => {
    if (filter !== "All" && a.status !== filter) return false;
    if (search && !a.candidate_name.toLowerCase().includes(search.toLowerCase()) && !a.job_title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const updateStatus = (appId: string, status: ApplicationStatus) => {
    setApps(apps.map((a) => a.id === appId ? { ...a, status } : a));
    if (selectedApp?.id === appId) setSelectedApp({ ...selectedApp, status });
    toast.success(`Status updated to ${status}`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Applicants" description={`${apps.length} total applicants`} />

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by name or job..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {statuses.map((s) => (
            <Button key={s} variant={filter === s ? "default" : "outline"} size="sm" onClick={() => setFilter(s)}>{s}</Button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="No applicants found" description="Try adjusting your filters" />
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Candidate</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden md:table-cell">Job</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden sm:table-cell">Match</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden lg:table-cell">Skills</th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Status</th>
                  <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((app) => (
                  <tr key={app.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-foreground">{app.candidate_name}</p>
                      <p className="text-xs text-muted-foreground">{app.candidate_email}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell"><p className="text-sm text-muted-foreground">{app.job_title}</p></td>
                    <td className="px-4 py-3 hidden sm:table-cell"><MatchBadge score={app.match_score} /></td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <div className="flex flex-wrap gap-1">{app.skills.slice(0, 3).map((s) => <SkillTag key={s} skill={s} />)}</div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={app.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSelectedApp(app)} title="View Resume"><FileText className="w-3.5 h-3.5" /></Button>
                        <select
                          className="text-xs border border-border rounded-md px-2 py-1 bg-card text-foreground"
                          value={app.status}
                          onChange={(e) => updateStatus(app.id, e.target.value as ApplicationStatus)}
                        >
                          {(["Applied", "Shortlisted", "Rejected", "Selected"] as ApplicationStatus[]).map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Resume Preview Drawer */}
      {selectedApp && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-foreground/20 backdrop-blur-sm" onClick={() => setSelectedApp(null)} />
          <div className="absolute right-0 top-0 bottom-0 w-full max-w-lg bg-card shadow-xl border-l border-border overflow-y-auto animate-fade-in">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-foreground">Candidate Details</h2>
                <Button variant="ghost" size="icon" onClick={() => setSelectedApp(null)}><X className="w-4 h-4" /></Button>
              </div>

              <div className="space-y-5">
                <div>
                  <h3 className="text-xl font-bold text-foreground">{selectedApp.candidate_name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedApp.candidate_email}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <MatchBadge score={selectedApp.match_score} />
                    <StatusBadge status={selectedApp.status} />
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Applied for</h4>
                  <p className="text-sm text-muted-foreground">{selectedApp.job_title} · {selectedApp.company}</p>
                  <p className="text-xs text-muted-foreground">Applied {selectedApp.applied_at} · {selectedApp.experience_years} years exp.</p>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Skills</h4>
                  <div className="flex flex-wrap gap-1.5">{selectedApp.skills.map((s) => <SkillTag key={s} skill={s} />)}</div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Education</h4>
                  {mockResume.education.map((e) => (
                    <div key={e.degree} className="p-2.5 rounded-lg border border-border mb-2">
                      <p className="text-sm font-medium text-foreground">{e.degree}</p>
                      <p className="text-xs text-muted-foreground">{e.institution} · {e.year}</p>
                    </div>
                  ))}
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Experience</h4>
                  {mockResume.experience.map((e) => (
                    <div key={e.title} className="p-2.5 rounded-lg border border-border mb-2">
                      <p className="text-sm font-medium text-foreground">{e.title}</p>
                      <p className="text-xs text-muted-foreground">{e.company} · {e.duration}</p>
                      <p className="text-xs text-muted-foreground mt-1">{e.description}</p>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 pt-2">
                  <Button size="sm" className="bg-success hover:bg-success/90 text-success-foreground" onClick={() => updateStatus(selectedApp.id, "Shortlisted")}>Shortlist</Button>
                  <Button size="sm" variant="outline" className="text-destructive" onClick={() => updateStatus(selectedApp.id, "Rejected")}>Reject</Button>
                  <Button size="sm" className="bg-primary" onClick={() => updateStatus(selectedApp.id, "Selected")}>Select</Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
