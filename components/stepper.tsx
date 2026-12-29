import { Check } from "lucide-react";
import Link from "next/link";
import type { Campaign } from "@/db/schema";

const STEPS = [
  { name: "Brief", path: "" },
  { name: "Plan", path: "/plan" },
  { name: "Drafts", path: "/drafts" },
  { name: "Launch", path: "/launch" },
] as const;

export type StepName = (typeof STEPS)[number]["name"];

// How many steps are finished in each status.
const DONE_STEPS = { planning: 1, drafting: 2, launched: 4 };
const OPEN_STEPS = { planning: 2, drafting: 4, launched: 4 };

type StepperProps = {
  campaign?: Pick<Campaign, "id" | "status">;
  current: StepName;
};

export function Stepper({ campaign, current }: StepperProps) {
  const done = campaign ? DONE_STEPS[campaign.status] : 0;
  const open = campaign ? OPEN_STEPS[campaign.status] : 0;

  return (
    <nav aria-label="Campaign steps">
      <ol className="grid grid-cols-4 gap-2">
        {STEPS.map(({ name, path }, index) => {
          const isCurrent = name === current;
          const content = (
            <span
              className={`flex flex-col items-center gap-1.5 border-t-2 pt-3 text-sm sm:flex-row ${
                isCurrent ? "border-primary font-medium" : "border-border text-muted-foreground"
              }`}
            >
              <span
                className={`flex size-6 items-center justify-center rounded-full text-xs ${
                  isCurrent ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                }`}
              >
                {index < done ? <Check className="size-3.5" aria-label="Done" /> : index + 1}
              </span>
              {name}
            </span>
          );

          return (
            <li key={name} aria-current={isCurrent ? "step" : undefined}>
              {campaign && index < open ? (
                <Link href={`/campaigns/${campaign.id}${path}`}>{content}</Link>
              ) : (
                content
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
