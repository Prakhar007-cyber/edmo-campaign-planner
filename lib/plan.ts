import { z } from "zod";
import { estimateRegistrations, type Channel } from "@/lib/channels";

export const planSchema = z.object({
  options: z.array(
    z.object({
      id: z.uuid(),
      selected: z.boolean(),
      budget: z.number("Enter a number.").int("Use whole dollars.").min(0).max(1_000_000),
    }),
  ),
});

export type PlanChanges = z.infer<typeof planSchema>["options"];

type PlanItem = { channel: Channel; budget: number; selected: boolean };

// Used by the server to block approval and by the UI for the live totals.
export function getPlanTotals(options: PlanItem[]) {
  const selected = options.filter((option) => option.selected);
  return {
    count: selected.length,
    budget: selected.reduce((sum, { budget }) => sum + budget, 0),
    registrations: selected.reduce(
      (sum, { channel, budget }) => sum + estimateRegistrations(channel, budget),
      0,
    ),
  };
}

export function getPlanProblem(options: PlanItem[], campaignBudget: number): string | null {
  const totals = getPlanTotals(options);
  if (totals.count === 0) return "Select at least one campaign option.";
  if (totals.budget > campaignBudget) {
    const over = (totals.budget - campaignBudget).toLocaleString("en-US");
    return `The selected options are $${over} over the budget.`;
  }
  return null;
}
