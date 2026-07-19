import { ArrowUpRightIcon } from "lucide-react";
import Link from "next/link";

import { ProjectBadges } from "@/components/project-badges";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import type { Project } from "@/lib/types";

export function ProjectCard({ project }: { project: Project }) {
  const visibleSkills = project.skills_needed.slice(0, 3);
  const remainingSkills = project.skills_needed.length - visibleSkills.length;

  return (
    <Link
      href={`/projects/${project.id}`}
      className="group block rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Card className="h-full gap-4 transition-colors group-hover:bg-muted/35 group-focus-visible:bg-muted/35">
        <CardHeader className="gap-3">
          <div className="flex items-start justify-between gap-4">
            <CardTitle className="text-lg font-semibold tracking-tight group-hover:text-teal-800 dark:group-hover:text-teal-200">
              {project.name}
            </CardTitle>
            <ArrowUpRightIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </div>
          <ProjectBadges project={project} />
          <CardDescription className="line-clamp-2 min-h-10 leading-5">
            {project.summary ?? "No summary has been added yet."}
          </CardDescription>
        </CardHeader>
        <CardContent className="mt-auto space-y-4">
          {visibleSkills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5" aria-label="Skills needed">
              {visibleSkills.map((skill) => (
                <Badge key={skill} variant="outline" className="font-normal">
                  {skill}
                </Badge>
              ))}
              {remainingSkills > 0 ? (
                <Badge variant="outline" className="font-normal">
                  +{remainingSkills}
                </Badge>
              ) : null}
            </div>
          ) : null}
          <div className="flex flex-col gap-1 border-t pt-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span className="truncate">
              {project.source_name ?? "Community submission"}
            </span>
            <time dateTime={project.last_updated ?? undefined}>
              Updated {formatDate(project.last_updated)}
            </time>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
