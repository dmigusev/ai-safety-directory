import { Badge } from "@/components/ui/badge";
import { formatLabel, formatProjectType } from "@/lib/format";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProjectBadgesProps {
  project: Pick<
    Project,
    "project_type" | "safety_area" | "stage" | "verification_status"
  >;
  showVerification?: boolean;
  className?: string;
}

export function ProjectBadges({
  project,
  showVerification = false,
  className,
}: ProjectBadgesProps) {
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      <Badge
        variant="outline"
        className="border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-900 dark:bg-teal-950/50 dark:text-teal-200"
      >
        {project.safety_area ?? "Safety area not specified"}
      </Badge>
      <Badge
        variant="outline"
        className={cn(
          project.project_type === "idea_up_for_grabs"
            ? "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200"
            : "border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-200",
        )}
      >
        {formatProjectType(project.project_type)}
      </Badge>
      {project.stage ? (
        <Badge variant="secondary">{formatLabel(project.stage)}</Badge>
      ) : null}
      {showVerification ? (
        <Badge
          variant="outline"
          className={cn(
            project.verification_status === "verified" &&
              "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200",
            project.verification_status === "stale" &&
              "border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-900 dark:bg-orange-950/50 dark:text-orange-200",
          )}
        >
          {formatLabel(project.verification_status)}
        </Badge>
      ) : null}
    </div>
  );
}
