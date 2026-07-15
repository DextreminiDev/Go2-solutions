"use client";

import type { DataMode } from "@/lib/cbam/types";
import { InfoBadge } from "@/components/ui/Tooltip";

interface DataModeToggleProps {
  value: DataMode;
  onChange: (value: DataMode) => void;
}

export function DataModeToggle({ value, onChange }: DataModeToggleProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-1.5 text-sm text-slate-300">
        Data source
        <InfoBadge text="EU default values carry a punitive mark-up on direct emissions. Verified actual data removes it — this is the biggest lever on your certificate cost." />
      </div>
      <div
        role="group"
        aria-label="Data source"
        className="grid grid-cols-2 gap-2 rounded-lg border border-border bg-surface-raised p-1"
      >
        <button
          type="button"
          aria-pressed={value === "default"}
          onClick={() => onChange("default")}
          className={`min-h-11 rounded-md px-3 text-sm font-medium transition-colors ${
            value === "default"
              ? "bg-amber-500/20 text-amber-300 ring-1 ring-inset ring-amber-500/50"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Using EU default values
        </button>
        <button
          type="button"
          aria-pressed={value === "actual"}
          onClick={() => onChange("actual")}
          className={`min-h-11 rounded-md px-3 text-sm font-medium transition-colors ${
            value === "actual"
              ? "bg-teal-500/20 text-teal-300 ring-1 ring-inset ring-teal-500/50"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          Verified actual data
        </button>
      </div>
    </div>
  );
}
