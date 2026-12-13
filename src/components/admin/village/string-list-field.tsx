"use client";

import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type StringListFieldProps = {
  label: string;
  description?: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder: string;
  addLabel: string;
  disabled?: boolean;
};

export function StringListField({
  label,
  description,
  values,
  onChange,
  placeholder,
  addLabel,
  disabled = false,
}: StringListFieldProps) {
  function update(index: number, value: string) {
    onChange(values.map((item, itemIndex) => (itemIndex === index ? value : item)));
  }

  function remove(index: number) {
    onChange(values.filter((_, itemIndex) => itemIndex !== index));
  }

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {description ? (
          <p className="text-xs text-text-muted">{description}</p>
        ) : null}
      </div>
      <div className="space-y-2">
        {values.length === 0 ? (
          <p className="rounded-lg border border-dashed bg-bg-secondary px-3 py-2 text-sm text-text-muted">
            Belum ada item.
          </p>
        ) : (
          values.map((item, index) => (
            <div key={index} className="flex gap-2">
              <Input
                value={item}
                onChange={(event) => update(index, event.target.value)}
                placeholder={`${placeholder} ${index + 1}`}
                disabled={disabled}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => remove(index)}
                disabled={disabled}
                aria-label={`Hapus ${label} ${index + 1}`}
              >
                <Trash2 className="text-destructive" aria-hidden="true" />
              </Button>
            </div>
          ))
        )}
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onChange([...values, ""])}
        disabled={disabled || values.length >= 50}
      >
        <Plus aria-hidden="true" />
        {addLabel}
      </Button>
    </div>
  );
}
