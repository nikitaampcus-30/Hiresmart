import { cn } from "@/lib/utils";

export default function SkillTag({ skill, className }: { skill: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-secondary text-secondary-foreground", className)}>
      {skill}
    </span>
  );
}
