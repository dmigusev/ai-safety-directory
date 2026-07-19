import { CheckIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const benefits = [
  "Express interest in projects",
  "Connect with collaborators through mutual opt-in",
  "Submit your own project",
  "Appear in the collaborator pool",
];

export function AccountBenefits({ className }: { className?: string }) {
  return (
    <ul className={cn("grid gap-2.5", className)}>
      {benefits.map((benefit) => (
        <li key={benefit} className="flex items-start gap-2.5 text-sm leading-5">
          <CheckIcon className="mt-0.5 size-4 shrink-0 text-teal-700 dark:text-teal-300" />
          <span>{benefit}</span>
        </li>
      ))}
    </ul>
  );
}
