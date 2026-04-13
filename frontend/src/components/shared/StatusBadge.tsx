import { cn } from "@/lib/utils";
import { ApplicationStatus } from "@/types";

const statusStyles: Record<ApplicationStatus, string> = {
  Applied: "bg-info/10 text-info",
  Shortlisted: "bg-warning/10 text-warning",
  Rejected: "bg-destructive/10 text-destructive",
  Selected: "bg-success/10 text-success",
};

export default function StatusBadge({ status, className }: { status: ApplicationStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium", statusStyles[status], className)}>
      {status}
    </span>
  );
}
