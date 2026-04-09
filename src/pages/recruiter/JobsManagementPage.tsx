import { useState } from "react";
import { Link } from "react-router-dom";
import { mockJobs } from "@/data/mockData";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus, MapPin, Users, Eye, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Job } from "@/types";

export default function JobsManagementPage() {
  const [jobs, setJobs] = useState<Job[]>(mockJobs);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const filtered = jobs.filter((j) => {
    if (statusFilter !== "All" && j.status !== statusFilter) return false;
    if (search && !j.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleDelete = (id: string) => {
    setJobs(jobs.filter((j) => j.id !== id));
    toast.success("Job deleted");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Manage Jobs" description={`${jobs.length} total jobs`}>
        <Link to="/recruiter/jobs/create"><Button className="gap-2"><Plus className="w-4 h-4" /> Create Job</Button></Link>
      </PageHeader>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search jobs..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2">
          {["All", "Active", "Closed", "Draft"].map((s) => (
            <Button key={s} variant={statusFilter === s ? "default" : "outline"} size="sm" onClick={() => setStatusFilter(s)}>{s}</Button>
          ))}
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Job Title</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden md:table-cell">Location</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden sm:table-cell">Applicants</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Status</th>
                <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3 hidden sm:table-cell">Created</th>
                <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((job) => (
                <tr key={job.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3"><p className="text-sm font-medium text-foreground">{job.title}</p></td>
                  <td className="px-4 py-3 hidden md:table-cell"><p className="text-sm text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" /> {job.location}</p></td>
                  <td className="px-4 py-3 hidden sm:table-cell"><p className="text-sm text-muted-foreground flex items-center gap-1"><Users className="w-3 h-3" /> {job.applicants_count}</p></td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${job.status === "Active" ? "bg-success/10 text-success" : job.status === "Closed" ? "bg-muted text-muted-foreground" : "bg-warning/10 text-warning"}`}>{job.status}</span>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell"><span className="text-sm text-muted-foreground">{job.created_at}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link to={`/recruiter/jobs/${job.id}`}><Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="w-3.5 h-3.5" /></Button></Link>
                      <Link to={`/recruiter/jobs/${job.id}/edit`}><Button variant="ghost" size="icon" className="h-8 w-8"><Pencil className="w-3.5 h-3.5" /></Button></Link>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(job.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
