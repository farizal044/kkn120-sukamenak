"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Option = {
  id: string;
  label: string;
};

type MultiSelectProps = {
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
  emptyText?: string;
  className?: string;
};

export function MultiSelect({
  options,
  value,
  onChange,
  emptyText = "Belum ada pilihan tersedia.",
  className,
}: MultiSelectProps) {
  function toggle(id: string) {
    if (value.includes(id)) {
      onChange(value.filter((item) => item !== id));
    } else {
      onChange([...value, id]);
    }
  }

  if (options.length === 0) {
    return <p className="text-sm text-text-muted">{emptyText}</p>;
  }

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {options.map((option) => {
        const selected = value.includes(option.id);
        return (
          <Button
            key={option.id}
            type="button"
            size="sm"
            variant={selected ? "default" : "outline"}
            onClick={() => toggle(option.id)}
            aria-pressed={selected}
            className="h-auto whitespace-normal py-1.5 text-left"
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}
