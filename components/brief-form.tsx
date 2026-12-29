"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorAlert } from "@/components/error-alert";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { sendJson } from "@/lib/api-client";
import { AUDIENCES, briefSchema, EVENT_TYPES } from "@/lib/brief";

type FieldErrors = Record<string, string>;

export function BriefForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setMessage("");

    const values = Object.fromEntries(new FormData(event.currentTarget));
    const brief = briefSchema.safeParse(values);
    if (!brief.success) {
      setErrors(Object.fromEntries(brief.error.issues.map((issue) => [issue.path[0], issue.message])));
      return;
    }

    setSaving(true);
    const result = await sendJson<{ id: string }>("POST", "/api/campaigns", brief.data);
    if (result.ok) {
      router.push(`/campaigns/${result.data.id}/plan`);
      return;
    }
    setErrors(Object.fromEntries(result.issues.map((issue) => [issue.field, issue.message])));
    setMessage(result.message);
    setSaving(false);
  }

  function fieldProps(name: string) {
    return {
      id: name,
      name,
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? `${name}-error` : undefined,
    };
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {message && <ErrorAlert message={message} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="eventType" label="Event type" error={errors.eventType}>
          <NativeSelect {...fieldProps("eventType")} defaultValue="" className="w-full">
            <NativeSelectOption value="">Choose one</NativeSelectOption>
            {Object.entries(EVENT_TYPES).map(([value, label]) => (
              <NativeSelectOption key={value} value={value}>
                {label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </FormField>
        <FormField id="audience" label="Audience" error={errors.audience}>
          <NativeSelect {...fieldProps("audience")} defaultValue="" className="w-full">
            <NativeSelectOption value="">Choose one</NativeSelectOption>
            {Object.entries(AUDIENCES).map(([value, label]) => (
              <NativeSelectOption key={value} value={value}>
                {label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </FormField>
        <FormField id="program" label="Program" error={errors.program}>
          <Input {...fieldProps("program")} placeholder="Online MBA" />
        </FormField>
        <FormField id="title" label="Event title" error={errors.title}>
          <Input {...fieldProps("title")} placeholder="Meet the Online MBA" />
        </FormField>
        <FormField id="eventDate" label="Date" error={errors.eventDate}>
          <Input {...fieldProps("eventDate")} type="date" />
        </FormField>
        <FormField id="eventTime" label="Time (Eastern)" error={errors.eventTime}>
          <Input {...fieldProps("eventTime")} type="time" />
        </FormField>
        <FormField id="registrationGoal" label="Registration goal" error={errors.registrationGoal}>
          <Input {...fieldProps("registrationGoal")} type="number" min={1} placeholder="100" />
        </FormField>
        <FormField id="budget" label="Paid budget (USD)" error={errors.budget}>
          <Input {...fieldProps("budget")} type="number" min={100} placeholder="4000" />
        </FormField>
      </div>
      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={saving}>
        {saving ? "Creating plan..." : "Get recommendations"}
      </Button>
    </form>
  );
}
