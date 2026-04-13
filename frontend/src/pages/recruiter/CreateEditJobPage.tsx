import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createJobApi, manageJobsApi } from "@/services/api";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";
import { toast } from "sonner";

export default function CreateEditJobPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [minExp, setMinExp] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] =
    useState<"Remote" | "Hybrid" | "Onsite">("Remote");

  // ─────────────────────────────────────────────
  // Load job for edit mode
  // ─────────────────────────────────────────────
  useEffect(() => {
    if (!isEdit || !id) return;

    manageJobsApi
      .getById(Number(id))
      .then((job) => {
        setTitle(job.title);
        setDescription(job.description);
        setSkills(job.required_skills ?? []);
        setMinExp(String(job.min_experience ?? ""));
        setLocation(job.location ?? "");
        setJobType(job.job_type ?? "Remote");
      })
      .catch(() => {
        toast.error("Failed to load job");
        navigate("/recruiter/jobs");
      })
      .finally(() => setLoading(false));
  }, [id, isEdit, navigate]);

  // ─────────────────────────────────────────────
  // Skills handling
  // ─────────────────────────────────────────────
  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) {
      setSkills([...skills, s]);
      setSkillInput("");
    }
  };

  // ─────────────────────────────────────────────
  // Submit
  // ─────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !description) {
      toast.error("Please fill required fields");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        title,
        description,
        required_skills: skills,
        min_experience: Number(minExp) || 0,
        location,
        job_type: jobType,
      };

      if (isEdit && id) {
        await manageJobsApi.update(Number(id), payload);
        toast.success("Job updated");
      } else {
        await createJobApi.create(payload);
        toast.success("Job created");
      }

      navigate("/recruiter/jobs");
    } catch {
      toast.error(isEdit ? "Failed to update job" : "Failed to create job");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center py-20">Loading...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <PageHeader
        title={isEdit ? "Edit Job" : "Create Job"}
        description={
          isEdit
            ? "Update job posting details"
            : "Post a new job opening"
        }
      />

      <form
        onSubmit={handleSubmit}
        className="bg-card rounded-xl border border-border p-6 space-y-5"
      >
        {/* Title */}
        <div className="space-y-2">
          <Label>Job Title *</Label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={submitting}
          />
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label>Description *</Label>
          <Textarea
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={submitting}
          />
        </div>

        {/* Skills */}
        <div className="space-y-2">
          <Label>Required Skills</Label>
          <div className="flex gap-2">
            <Input
              placeholder="Add skill"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSkill();
                }
              }}
            />
            <Button type="button" variant="outline" onClick={addSkill}>
              Add
            </Button>
          </div>

          {skills.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {skills.map((s) => (
                <span
                  key={s}
                  className="flex items-center gap-1 px-2 py-1 text-xs rounded bg-secondary"
                >
                  {s}
                  <button
                    type="button"
                    onClick={() =>
                      setSkills(skills.filter((x) => x !== s))
                    }
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Experience & Location */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label>Minimum Experience (years)</Label>
            <Input
              type="number"
              min="0"
              value={minExp}
              onChange={(e) => setMinExp(e.target.value)}
            />
          </div>
          <div>
            <Label>Location</Label>
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>

        {/* Job Type */}
        <div>
          <Label>Job Type</Label>
          <div className="flex gap-2 mt-2">
            {(["Remote", "Hybrid", "Onsite"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setJobType(t)}
                className={`px-4 py-2 rounded border ${
                  jobType === t
                    ? "border-primary bg-secondary"
                    : "border-border"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={submitting}>
            {isEdit ? "Update Job" : "Create Job"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/recruiter/jobs")}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
