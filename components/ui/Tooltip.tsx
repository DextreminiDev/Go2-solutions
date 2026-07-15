"use client";

import { useId, useState } from "react";

interface InfoBadgeProps {
  text: string;
}

/**
 * Small "i" badge that reveals an explanatory tooltip on hover or focus.
 * Used throughout the dashboard to make non-obvious CBAM rules explicit
 * (e.g. "indirect emissions reported but not charged for aluminium").
 */
export function InfoBadge({ text }: InfoBadgeProps) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-describedby={id}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((o) => !o)}
        className="flex h-4 w-4 items-center justify-center rounded-full border border-slate-500 text-[10px] leading-none text-slate-400 hover:border-teal-500 hover:text-teal-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500"
      >
        i
      </button>
      <span
        id={id}
        role="tooltip"
        className={`num absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2 rounded-md border border-border bg-surface-raised px-3 py-2 text-xs font-normal leading-snug text-slate-200 shadow-lg transition-opacity ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {text}
      </span>
    </span>
  );
}
