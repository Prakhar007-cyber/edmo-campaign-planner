import { formatMoney } from "@/lib/format";

type TotalProps = { label: string; value: string; target: string; note: string; warn: boolean };

function Total({ label, value, target, note, warn }: TotalProps) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-xl font-semibold tabular-nums">
        {value} <span className="text-sm font-normal text-muted-foreground">of {target}</span>
      </p>
      <p className={`text-sm ${warn ? "text-destructive" : "text-muted-foreground"}`}>{note}</p>
    </div>
  );
}

type PlanTotalsProps = {
  registrations: number;
  goal: number;
  spent: number;
  budget: number;
};

export function PlanTotals({ registrations, goal, spent, budget }: PlanTotalsProps) {
  const missing = goal - registrations;
  const left = budget - spent;

  return (
    <div className="grid grid-cols-2 gap-4" aria-live="polite">
      <Total
        label="Estimated registrations"
        value={registrations.toLocaleString("en-US")}
        target={`${goal.toLocaleString("en-US")} goal`}
        note={missing > 0 ? `${missing.toLocaleString("en-US")} short of the goal` : "Goal reached"}
        warn={missing > 0}
      />
      <Total
        label="Selected budget"
        value={formatMoney(spent)}
        target={formatMoney(budget)}
        note={left < 0 ? `${formatMoney(-left)} over budget` : `${formatMoney(left)} left`}
        warn={left < 0}
      />
    </div>
  );
}
