import { cn } from "@/lib/utils";
import { ApplicationStatus } from "@/types";

const statusStyles: Record<ApplicationStatus, string> = {
  Applied: "bg-info/10 text-info",
  Shortlisted: "bg-warning/10 text-warning",
  Interview: "bg-primary/10 text-primary",
  Selected: "bg-success/10 text-success",
  Rejected: "bg-destructive/10 text-destructive",
  Withdrawn: "bg-muted/10 text-muted-foreground",
  Offer: "bg-accent/10 text-accent-foreground",
};

export default function StatusBadge({ status, className }: { status: ApplicationStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium", statusStyles[status], className)}>
      {status}
    </span>
  );
}
