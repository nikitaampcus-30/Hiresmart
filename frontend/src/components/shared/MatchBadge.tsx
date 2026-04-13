import { cn } from "@/lib/utils";

export default function MatchBadge({ score, className }: { score: number; className?: string }) {
  const color = score >= 80 ? "text-success bg-success/10" : score >= 60 ? "text-warning bg-warning/10" : "text-muted-foreground bg-muted";
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold", color, className)}>
      {score}% match
    </span>
  );
}
