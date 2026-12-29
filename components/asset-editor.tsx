"use client";

import { useState } from "react";
import { CharacterCounter } from "@/components/character-counter";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FORM_FIELDS, type AssetContent, type FormField as FormFieldName } from "@/lib/asset-content";
import { getTextFields } from "@/lib/asset-fields";
import type { FieldIssue } from "@/lib/errors";

type AssetEditorProps = {
  assetId: string;
  initialContent: AssetContent;
  issues: FieldIssue[];
  saving: boolean;
  onSave: (content: AssetContent) => void;
  onCancel: () => void;
};

export function AssetEditor({
  assetId,
  initialContent,
  issues,
  saving,
  onSave,
  onCancel,
}: AssetEditorProps) {
  const [content, setContent] = useState(initialContent);
  const values: Record<string, unknown> = content;

  function getError(field: string) {
    return issues
      .filter((issue) => issue.field === field)
      .map(({ message }) => message)
      .join(" ");
  }

  function setText(name: string, value: string) {
    setContent({ ...content, [name]: value });
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    onSave(content);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {getTextFields(content).map(({ name, label, limit, multiline }) => {
        const id = `${assetId}-${name}`;
        const value = String(values[name]);
        const error = getError(name);
        const inputProps = {
          id,
          value,
          "aria-invalid": Boolean(error) || (limit !== undefined && value.length > limit),
          "aria-describedby": error ? `${id}-error` : undefined,
        };
        return (
          <FormField
            key={name}
            id={id}
            label={label}
            error={error}
            hint={limit && <CharacterCounter length={value.trim().length} limit={limit} />}
          >
            {multiline ? (
              <Textarea {...inputProps} onChange={(event) => setText(name, event.target.value)} />
            ) : (
              <Input {...inputProps} onChange={(event) => setText(name, event.target.value)} />
            )}
          </FormField>
        );
      })}

      {content.type === "form" && (
        <FieldPicker
          fields={content.fields}
          error={getError("fields")}
          onChange={(fields) => setContent({ ...content, fields })}
        />
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

type FieldPickerProps = {
  fields: FormFieldName[];
  error?: string;
  onChange: (fields: FormFieldName[]) => void;
};

function FieldPicker({ fields, error, onChange }: FieldPickerProps) {
  const allFields = Object.keys(FORM_FIELDS) as FormFieldName[];

  function toggle(field: FormFieldName) {
    onChange(allFields.filter((item) => (item === field ? !fields.includes(item) : fields.includes(item))));
  }

  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium">Form fields</legend>
      {allFields.map((field) => (
        <Label key={field} className="font-normal">
          <Checkbox checked={fields.includes(field)} onCheckedChange={() => toggle(field)} />
          {FORM_FIELDS[field]}
        </Label>
      ))}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
}
