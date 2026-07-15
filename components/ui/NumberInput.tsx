"use client";

import type { ChangeEvent } from "react";
import { useId } from "react";
import { FieldLabel } from "./FieldLabel";

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
  min?: number;
  step?: number | "any";
  info?: string;
}

export function NumberInput({
  label,
  value,
  onChange,
  suffix,
  min = 0,
  step = "any",
  info,
}: NumberInputProps) {
  const id = useId();

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value;
    if (raw === "") {
      onChange(0);
      return;
    }
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) onChange(parsed);
  }

  return (
    <div>
      <FieldLabel htmlFor={id} label={label} info={info} />
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={min}
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={handleChange}
        className="num min-h-11 w-full rounded-lg border border-border bg-surface-raised px-3 text-sm text-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500"
      />
      {suffix ? <span className="mt-1 block text-[11px] text-slate-500">{suffix}</span> : null}
    </div>
  );
}
