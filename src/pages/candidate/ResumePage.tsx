import { useState } from "react";
import { mockResume } from "@/data/mockData";
import { useAuth } from "@/contexts/AuthContext";
import { PageHeader } from "@/components/shared/PageHeader";
import SkillTag from "@/components/shared/SkillTag";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload, FileText, Trash2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function ResumePage() {
  const { user } = useAuth();
  const [hasResume, setHasResume] = useState(true);
  const [dragOver, setDragOver] = useState(false);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Resume & Profile" description="Manage your resume and profile information" />

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upload Section */}
        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Resume</h2>
          
          {hasResume ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 rounded-lg border border-border bg-secondary/30">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                  <FileText className="w-5 h-5 text-secondary-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{mockResume.file_name}</p>
                  <p className="text-xs text-muted-foreground">Uploaded {mockResume.uploaded_at}</p>
                </div>
                <CheckCircle2 className="w-4 h-4 text-success" />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="gap-1.5" onClick={() => toast.success("Resume replaced!")}>
                  <Upload className="w-3.5 h-3.5" /> Replace
                </Button>
                <Button variant="outline" size="sm" className="gap-1.5 text-destructive hover:bg-destructive/10" onClick={() => { setHasResume(false); toast.success("Resume deleted"); }}>
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </Button>
              </div>
            </div>
          ) : (
            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${dragOver ? "border-primary bg-secondary/50" : "border-border hover:border-primary/50"}`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); setHasResume(true); toast.success("Resume uploaded!"); }}
              onClick={() => { setHasResume(true); toast.success("Resume uploaded!"); }}
            >
              <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-medium text-foreground mb-1">Drop your resume here or click to upload</p>
              <p className="text-xs text-muted-foreground">Supports PDF, DOCX (max 5MB)</p>
            </div>
          )}

          {/* Parsed Resume Summary */}
          {hasResume && (
            <div className="mt-6 space-y-4">
              <h3 className="text-sm font-semibold text-foreground">Parsed Resume Summary</h3>
              <div>
                <Label className="text-xs text-muted-foreground">Skills</Label>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {mockResume.skills.map((s) => <SkillTag key={s} skill={s} />)}
                </div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Education</Label>
                {mockResume.education.map((e) => (
                  <div key={e.degree} className="mt-1.5 p-2.5 rounded-lg border border-border">
                    <p className="text-sm font-medium text-foreground">{e.degree}</p>
                    <p className="text-xs text-muted-foreground">{e.institution} · {e.year}</p>
                  </div>
                ))}
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Experience</Label>
                {mockResume.experience.map((e) => (
                  <div key={e.title} className="mt-1.5 p-2.5 rounded-lg border border-border">
                    <p className="text-sm font-medium text-foreground">{e.title}</p>
                    <p className="text-xs text-muted-foreground">{e.company} · {e.duration}</p>
                    <p className="text-xs text-muted-foreground mt-1">{e.description}</p>
                  </div>
                ))}
              </div>
              {mockResume.certifications && (
                <div>
                  <Label className="text-xs text-muted-foreground">Certifications</Label>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {mockResume.certifications.map((c) => <SkillTag key={c} skill={c} />)}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Profile Fields */}
        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Profile Details</h2>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Full Name</Label><Input defaultValue={user?.name} /></div>
            <div className="space-y-2"><Label>Email</Label><Input defaultValue={user?.email} type="email" /></div>
            <div className="space-y-2"><Label>Phone</Label><Input defaultValue={user?.phone || ""} /></div>
            <div className="space-y-2"><Label>Location</Label><Input defaultValue={user?.location || ""} /></div>
            <div className="space-y-2"><Label>Bio</Label><Textarea defaultValue={user?.bio || ""} rows={3} /></div>
            <Button onClick={() => toast.success("Profile saved!")}>Save Profile</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
