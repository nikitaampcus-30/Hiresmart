import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { browseJobsApi, matchingApi } from "@/services/api";
import { Job } from "@/types";
import MatchBadge from "@/components/shared/MatchBadge";
import SkillTag from "@/components/shared/SkillTag";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Briefcase, ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function JobDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState<(Job & { is_shortlisted?: boolean; has_applied?: boolean }) | null>(null);
  const [matchDetails, setMatchDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchJobDetails = async () => {
      if (!id) {
        setError("Job ID not found");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        // Fetch job details
        const jobData = await browseJobsApi.getDetail(Number(id));
        setJob(jobData);

        // Fetch match details
        try {
          const matchData = await matchingApi.getMatchDetail(Number(id));
          setMatchDetails(matchData);
        } catch (err) {
          // Match details might not be available, that's ok
          console.log("Match details not available");
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load job details";
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchJobDetails();
  }, [id]);

  const handleApply = async () => {
    if (!job || !id) return;
    try {
      setApplying(true);
      await browseJobsApi.apply(id);
      toast.success("Application submitted!");
      setJob({ ...job, has_applied: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to apply";
      toast.error(message);
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-semibold text-foreground">Job not found</h2>
        <Link to="/candidate/jobs" className="text-primary hover:underline text-sm mt-2 inline-block">Back to jobs</Link>
      </div>
    );
  }

  const matchPercentage = matchDetails?.match_percentage || 0;
  const matchedSkills = matchDetails?.matched_skill_names || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <Link to="/candidate/jobs" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4" /> Back to jobs
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h1 className="text-2xl font-bold text-foreground">{job.title}</h1>
                <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                  <Briefcase className="w-3.5 h-3.5" /> {job.company} · <MapPin className="w-3.5 h-3.5" /> {job.location} · {job.job_type}
                </p>
              </div>
              <MatchBadge score={matchPercentage} />
            </div>

            <div className="prose prose-sm max-w-none text-muted-foreground">
              <p>{job.description}</p>
            </div>

            <div className="mt-5">
              <h3 className="text-sm font-semibold text-foreground mb-2">Required Skills</h3>
              <div className="flex flex-wrap gap-1.5">
                {job.required_skills.map((s) => <SkillTag key={s} skill={s} />)}
              </div>
            </div>

            <div className="flex items-center gap-4 mt-5 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {job.min_experience}+ years</span>
              <span>Posted {job.created_at}</span>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-card rounded-xl border border-border p-5 sticky top-20">
            <Button 
              className="w-full mb-3" 
              onClick={handleApply}
              disabled={applying || job.has_applied}
            >
              {applying ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Applying...
                </>
              ) : job.has_applied ? (
                "Already Applied"
              ) : (
                "Apply Now"
              )}
            </Button>
            <Button variant="outline" className="w-full" onClick={() => toast.success("Job saved!")}>Save Job</Button>

            {matchedSkills.length > 0 && (
              <div className="mt-5 pt-5 border-t border-border">
                <h3 className="text-sm font-semibold text-foreground mb-2">Why this matches you</h3>
                <div className="space-y-1.5">
                  {matchedSkills.map((skill) => (
                    <span key={skill} className="flex items-center gap-1.5 text-xs text-success">
                      <CheckCircle2 className="w-3 h-3" /> {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 pt-5 border-t border-border">
              <h3 className="text-sm font-semibold text-foreground mb-1">Posted by</h3>
              <p className="text-sm text-muted-foreground">{job.recruiter_name || "Recruiter"}</p>
              <p className="text-xs text-muted-foreground">{job.company}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
