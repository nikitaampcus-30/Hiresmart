import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { mockJobs } from "@/data/mockData";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";
import { toast } from "sonner";

export default function CreateEditJobPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const existing = id ? mockJobs.find((j) => j.id === id) : null;
  const isEdit = !!existing;

  const [title, setTitle] = useState(existing?.title || "");
  const [description, setDescription] = useState(existing?.description || "");
  const [skills, setSkills] = useState<string[]>(existing?.required_skills || []);
  const [skillInput, setSkillInput] = useState("");
  const [minExp, setMinExp] = useState(String(existing?.min_experience || ""));
  const [location, setLocation] = useState(existing?.location || "");
  const [jobType, setJobType] = useState(existing?.job_type || "Remote");

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) { toast.error("Please fill required fields"); return; }
    toast.success(isEdit ? "Job updated!" : "Job created!");
    navigate("/recruiter/jobs");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <PageHeader title={isEdit ? "Edit Job" : "Create Job"} description={isEdit ? "Update job posting details" : "Post a new job opening"} />

      <form onSubmit={handleSubmit} className="bg-card rounded-xl border border-border p-6 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="title">Job Title *</Label>
          <Input id="title" placeholder="e.g. Senior Backend Engineer" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="desc">Description *</Label>
          <Textarea id="desc" placeholder="Describe the role, responsibilities, and what you're looking for..." rows={5} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label>Required Skills</Label>
          <div className="flex gap-2">
            <Input placeholder="Add a skill..." value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } }} />
            <Button type="button" variant="outline" onClick={addSkill}>Add</Button>
          </div>
          {skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {skills.map((s) => (
                <span key={s} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-secondary text-secondary-foreground">
                  {s}
                  <button type="button" onClick={() => setSkills(skills.filter((x) => x !== s))}><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="exp">Minimum Experience (years)</Label>
            <Input id="exp" type="number" min="0" placeholder="e.g. 3" value={minExp} onChange={(e) => setMinExp(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="loc">Location</Label>
            <Input id="loc" placeholder="e.g. San Francisco, CA" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Job Type</Label>
          <div className="flex gap-2">
            {(["Remote", "Hybrid", "Onsite"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setJobType(t)}
                className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${jobType === t ? "border-primary bg-secondary text-secondary-foreground" : "border-border text-muted-foreground hover:border-primary/50"}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="submit">{isEdit ? "Update Job" : "Create Job"}</Button>
          <Button type="button" variant="outline" onClick={() => navigate("/recruiter/jobs")}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
