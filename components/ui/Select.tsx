"use client";

import { useId } from "react";
import { FieldLabel } from "./FieldLabel";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  info?: string;
}

export function Select({ label, value, onChange, options, info }: SelectProps) {
  const id = useId();

  return (
    <div>
      <FieldLabel htmlFor={id} label={label} info={info} />
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-full rounded-lg border border-border bg-surface-raised px-3 text-sm text-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
