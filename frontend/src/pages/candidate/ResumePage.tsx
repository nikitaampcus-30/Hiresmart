import { useState, useEffect } from "react";
import { resumeApi, usersApi } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import { Resume } from "@/types";
import { PageHeader } from "@/components/shared/PageHeader";
import SkillTag from "@/components/shared/SkillTag";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload, FileText, Trash2, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function ResumePage() {
  const { user } = useAuth();
  const [resume, setResume] = useState<Resume | null>(null);
  const [hasResume, setHasResume] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Profile form state
  const [profileData, setProfileData] = useState({
    full_name: user?.name || "",
    email: user?.email || "",
    phone: "",
    location: "",
    bio: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch resume
        const resumeData = await resumeApi.getResume();
        if (resumeData) {
          setResume(resumeData);
          setHasResume(true);
        } else {
          setHasResume(false);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load resume";
        console.log(message); // Not critical
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleFileUpload = async (file: File) => {
    try {
      setUploading(true);
      const resumeData = await resumeApi.uploadResume(file);
      setResume(resumeData);
      setHasResume(true);
      toast.success("Resume uploaded successfully!");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to upload resume";
      toast.error(message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteResume = async () => {
    try {
      setDeleting(true);
      await resumeApi.deleteResume();
      setResume(null);
      setHasResume(false);
      toast.success("Resume deleted!");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete resume";
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setSavingProfile(true);
      await usersApi.updateMe(profileData);
      toast.success("Profile saved!");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save profile";
      toast.error(message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDragDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Resume & Profile" description="Manage your resume and profile information" />

      {error && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upload Section */}
        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Resume</h2>
          
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : hasResume && resume ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 rounded-lg border border-border bg-secondary/30">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                  <FileText className="w-5 h-5 text-secondary-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{resume.file_name}</p>
                  <p className="text-xs text-muted-foreground">Uploaded {resume.uploaded_at}</p>
                </div>
                <CheckCircle2 className="w-4 h-4 text-success" />
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-1.5"
                  onClick={() => document.getElementById("file-input")?.click()}
                  disabled={uploading}
                >
                  <Upload className="w-3.5 h-3.5" /> 
                  {uploading ? "Uploading..." : "Replace"}
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-1.5 text-destructive hover:bg-destructive/10"
                  onClick={handleDeleteResume}
                  disabled={deleting}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {deleting ? "Deleting..." : "Delete"}
                </Button>
              </div>
            </div>
          ) : (
            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${dragOver ? "border-primary bg-secondary/50" : "border-border hover:border-primary/50"}`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDragDrop}
              onClick={() => document.getElementById("file-input")?.click()}
            >
              <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-medium text-foreground mb-1">Drop your resume here or click to upload</p>
              <p className="text-xs text-muted-foreground">Supports PDF, DOCX (max 5MB)</p>
            </div>
          )}

          <input
            id="file-input"
            type="file"
            accept=".pdf,.docx,.doc"
            style={{ display: "none" }}
            onChange={(e) => {
              if (e.target.files?.[0]) {
                handleFileUpload(e.target.files[0]);
              }
            }}
          />

          {/* Parsed Resume Summary */}
          {hasResume && resume && (
            <div className="mt-6 space-y-4">
              <h3 className="text-sm font-semibold text-foreground">Resume Summary</h3>
              {resume.skills && resume.skills.length > 0 && (
                <div>
                  <Label className="text-xs text-muted-foreground">Skills</Label>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {resume.skills.map((s) => <SkillTag key={s} skill={s} />)}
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
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input 
                value={profileData.full_name}
                onChange={(e) => setProfileData({...profileData, full_name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input 
                type="email"
                value={profileData.email}
                onChange={(e) => setProfileData({...profileData, email: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input 
                value={profileData.phone}
                onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>Location</Label>
              <Input 
                value={profileData.location}
                onChange={(e) => setProfileData({...profileData, location: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>Bio</Label>
              <Textarea 
                value={profileData.bio}
                onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                rows={3}
              />
            </div>
            <Button 
              onClick={handleSaveProfile}
              disabled={savingProfile}
            >
              {savingProfile ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Profile"
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
