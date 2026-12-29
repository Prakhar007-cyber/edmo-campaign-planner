"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ErrorAlert } from "@/components/error-alert";
import { PlanOptionCard } from "@/components/plan-option-card";
import { PlanTotals } from "@/components/plan-totals";
import { Button } from "@/components/ui/button";
import type { Campaign, PlanOption } from "@/db/schema";
import { sendJson, type ApiResult } from "@/lib/api-client";
import { getPlanProblem, getPlanTotals } from "@/lib/plan";

type PlanEditorProps = {
  campaign: Pick<Campaign, "id" | "budget" | "registrationGoal" | "status">;
  initialOptions: PlanOption[];
};

export function PlanEditor({ campaign, initialOptions }: PlanEditorProps) {
  const router = useRouter();
  const [options, setOptions] = useState(initialOptions);
  const [error, setError] = useState("");
  const [approving, setApproving] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  // Saves run one after another, so an older save can never overwrite a newer one.
  const lastSave = useRef<Promise<unknown>>(Promise.resolve());

  const locked = campaign.status !== "planning";
  const totals = getPlanTotals(options);
  const problem = getPlanProblem(options, campaign.budget);
  const planUrl = `/api/campaigns/${campaign.id}/plan`;

  function save(nextOptions: PlanOption[]): Promise<ApiResult<unknown>> {
    const changes = nextOptions.map(({ id, selected, budget }) => ({ id, selected, budget }));
    const request = lastSave.current.then(() => sendJson("PUT", planUrl, { options: changes }));
    lastSave.current = request;
    return request;
  }

  async function saveAndShowError(nextOptions: PlanOption[]) {
    setSaveStatus("Saving...");
    const request = save(nextOptions);
    const result = await request;
    setError(result.ok ? "" : result.message);
    // Only the newest save may report the final status.
    if (lastSave.current === request) setSaveStatus(result.ok ? "All changes saved." : "Not saved.");
  }

  function changeOption(changed: PlanOption) {
    const nextOptions = options.map((option) => (option.id === changed.id ? changed : option));
    setOptions(nextOptions);
    return nextOptions;
  }

  async function handleApprove() {
    setApproving(true);
    setError("");
    const saved = await save(options);
    const result = saved.ok ? await sendJson("POST", `${planUrl}/approve`) : saved;
    if (result.ok) {
      router.push(`/campaigns/${campaign.id}/drafts`);
      router.refresh();
      return;
    }
    setError(result.message);
    setApproving(false);
  }

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 space-y-3 rounded-xl border bg-background p-4 shadow-sm">
        <PlanTotals
          registrations={totals.registrations}
          goal={campaign.registrationGoal}
          spent={totals.budget}
          budget={campaign.budget}
        />
        {!locked && (
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={handleApprove} disabled={approving || problem !== null}>
              {approving ? "Creating drafts..." : "Approve plan"}
            </Button>
            <p className="text-sm text-muted-foreground">
              {problem ?? "Approving locks the plan and creates the drafts."}
            </p>
            <p role="status" className="text-sm text-muted-foreground">
              {saveStatus}
            </p>
          </div>
        )}
        {locked && (
          <p className="text-sm text-muted-foreground">This plan is approved and locked.</p>
        )}
        {error && <ErrorAlert message={error} />}
      </div>

      <ul className="grid gap-4 md:grid-cols-2">
        {options.map((option) => (
          <PlanOptionCard
            key={option.id}
            option={option}
            disabled={locked || approving}
            onToggle={(selected) => saveAndShowError(changeOption({ ...option, selected }))}
            onBudgetChange={(budget) => changeOption({ ...option, budget })}
            onBudgetBlur={() => saveAndShowError(options)}
          />
        ))}
      </ul>
    </div>
  );
}
