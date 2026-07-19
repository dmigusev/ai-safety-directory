"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ProjectSort } from "@/lib/queries";

export function SortSelect({
  value,
  queryString,
}: {
  value: ProjectSort;
  queryString: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function changeSort(nextValue: ProjectSort | null) {
    if (!nextValue) return;
    const params = new URLSearchParams(queryString);
    params.delete("page");
    if (nextValue === "newest") params.delete("sort");
    else params.set("sort", nextValue);

    const query = params.toString();
    startTransition(() => {
      router.push(query ? `/projects?${query}` : "/projects", {
        scroll: false,
      });
    });
  }

  return (
    <Select
      value={value}
      onValueChange={changeSort}
      disabled={isPending}
      items={{ newest: "Recently updated", name: "Name A–Z" }}
    >
      <SelectTrigger className="h-9 min-w-40" aria-label="Sort projects">
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        <SelectItem value="newest">Recently updated</SelectItem>
        <SelectItem value="name">Name A–Z</SelectItem>
      </SelectContent>
    </Select>
  );
}
