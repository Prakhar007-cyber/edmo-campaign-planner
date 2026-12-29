import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PlanOption } from "@/db/schema";
import { CHANNEL_INFO, estimateRegistrations } from "@/lib/channels";
import { formatMoney } from "@/lib/format";

type PlanOptionCardProps = {
  option: PlanOption;
  disabled: boolean;
  onToggle: (selected: boolean) => void;
  onBudgetChange: (budget: number) => void;
  onBudgetBlur: () => void;
};

export function PlanOptionCard({
  option,
  disabled,
  onToggle,
  onBudgetChange,
  onBudgetBlur,
}: PlanOptionCardProps) {
  const { label, costPerRegistration } = CHANNEL_INFO[option.channel];
  const budgetId = `budget-${option.id}`;

  function handleBudgetChange(event: React.ChangeEvent<HTMLInputElement>) {
    const digits = event.target.value.replace(/\D/g, "").slice(0, 7);
    onBudgetChange(Number(digits));
  }

  return (
    <li
      className={`flex flex-col gap-4 rounded-xl border bg-background p-4 ${
        option.selected ? "border-primary" : ""
      }`}
    >
      <Label className="gap-3 text-base font-semibold">
        <Checkbox checked={option.selected} disabled={disabled} onCheckedChange={onToggle} />
        {label}
      </Label>
      <dl className="flex-1 space-y-3 text-sm">
        <div>
          <dt className="text-muted-foreground">Audience</dt>
          <dd>{option.audience}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Why this channel</dt>
          <dd>{option.reason}</dd>
        </div>
      </dl>
      <div className="grid grid-cols-2 items-end gap-4 border-t pt-4">
        <div className="space-y-1.5">
          <Label htmlFor={budgetId}>Budget (USD)</Label>
          <Input
            id={budgetId}
            inputMode="numeric"
            value={option.budget}
            disabled={disabled}
            onChange={handleBudgetChange}
            onBlur={onBudgetBlur}
          />
        </div>
        <div className="text-sm">
          <p className="text-lg font-semibold tabular-nums">
            {estimateRegistrations(option.channel, option.budget).toLocaleString("en-US")}
          </p>
          <p className="text-muted-foreground">
            registrations at {formatMoney(costPerRegistration)} each
          </p>
        </div>
      </div>
    </li>
  );
}
