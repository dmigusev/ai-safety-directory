"use client";

import { SlidersHorizontalIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SAFETY_AREAS, STAGES, COMPENSATION_TYPES } from "@/lib/constants";
import { formatLabel } from "@/lib/format";
import type {
  LocationFilter,
  ProjectListFilters,
} from "@/lib/queries";
import type { ProjectType } from "@/lib/types";
import { cn } from "@/lib/utils";

interface FilterSidebarProps {
  filters: ProjectListFilters;
  queryString: string;
  activeCount: number;
}

type MultiFilterKey = "safety_area" | "stage" | "compensation";

export function FilterSidebar({
  filters,
  queryString,
  activeCount,
}: FilterSidebarProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function navigate(params: URLSearchParams) {
    params.delete("page");
    const query = params.toString();
    startTransition(() => {
      router.push(query ? `/projects?${query}` : "/projects", {
        scroll: false,
      });
    });
  }

  function updateMulti(key: MultiFilterKey, value: string, checked: boolean) {
    const params = new URLSearchParams(queryString);
    const values = new Set(params.getAll(key));

    if (checked) values.add(value);
    else values.delete(value);

    params.delete(key);
    values.forEach((selected) => params.append(key, selected));
    navigate(params);
  }

  function updateSingle(
    key: "project_type" | "location",
    value: ProjectType | LocationFilter | null,
  ) {
    const params = new URLSearchParams(queryString);
    if (value) params.set(key, value);
    else params.delete(key);
    navigate(params);
  }

  const content = (
    <div
      className={cn("space-y-7", isPending && "pointer-events-none opacity-60")}
      aria-busy={isPending}
    >
      <FilterGroup title="Project type">
        {[
          { label: "All projects", value: null },
          { label: "Seeking collaborators", value: "seeking_collaborators" },
          { label: "Ideas up for grabs", value: "idea_up_for_grabs" },
        ].map((option) => (
          <RadioFilter
            key={option.label}
            label={option.label}
            checked={filters.projectType === option.value}
            onChange={() =>
              updateSingle("project_type", option.value as ProjectType | null)
            }
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Safety area">
        {SAFETY_AREAS.map((area) => (
          <CheckboxFilter
            key={area}
            label={area}
            checked={filters.safetyAreas.includes(area)}
            onCheckedChange={(checked) =>
              updateMulti("safety_area", area, checked)
            }
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Stage">
        {STAGES.map((stage) => (
          <CheckboxFilter
            key={stage}
            label={formatLabel(stage)}
            checked={filters.stages.includes(stage)}
            onCheckedChange={(checked) => updateMulti("stage", stage, checked)}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Location">
        {[
          { label: "Any location", value: null },
          { label: "Remote", value: "remote" },
          { label: "Other", value: "other" },
        ].map((option) => (
          <RadioFilter
            key={option.label}
            label={option.label}
            checked={filters.location === option.value}
            onChange={() =>
              updateSingle("location", option.value as LocationFilter | null)
            }
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Compensation">
        {COMPENSATION_TYPES.map((compensation) => (
          <CheckboxFilter
            key={compensation}
            label={formatLabel(compensation)}
            checked={filters.compensation.includes(compensation)}
            onCheckedChange={(checked) =>
              updateMulti("compensation", compensation, checked)
            }
          />
        ))}
      </FilterGroup>

      {activeCount > 0 ? (
        <Link
          href="/projects"
          className="inline-flex text-sm font-medium underline underline-offset-4 hover:text-muted-foreground"
        >
          Clear all filters
        </Link>
      ) : null}
    </div>
  );

  return (
    <aside aria-label="Project filters">
      <details className="rounded-xl border bg-card lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-medium marker:hidden">
          <span className="flex items-center gap-2">
            <SlidersHorizontalIcon className="size-4" />
            Filters
          </span>
          {activeCount > 0 ? (
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
              {activeCount}
            </span>
          ) : null}
        </summary>
        <div className="border-t px-4 py-5">{content}</div>
      </details>
      <div className="sticky top-6 hidden rounded-xl border bg-card p-5 lg:block">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-semibold">Filters</h2>
          {activeCount > 0 ? (
            <span className="text-xs text-muted-foreground">
              {activeCount} active
            </span>
          ) : null}
        </div>
        {content}
      </div>
    </aside>
  );
}

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

function CheckboxFilter({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-4">
      <Checkbox checked={checked} onCheckedChange={onCheckedChange} />
      <span>{label}</span>
    </label>
  );
}

function RadioFilter({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm">
      <input
        type="radio"
        checked={checked}
        onChange={onChange}
        className="size-4 accent-primary"
      />
      <span>{label}</span>
    </label>
  );
}
