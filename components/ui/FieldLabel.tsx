import { InfoBadge } from "./Tooltip";

interface FieldLabelProps {
  htmlFor: string;
  label: string;
  info?: string;
}

/**
 * Shared label row for form fields. Reserves a fixed two-line height so
 * fields sitting side-by-side in a grid stay aligned regardless of whether
 * an individual label wraps to one or two lines.
 */
export function FieldLabel({ htmlFor, label, info }: FieldLabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 flex min-h-[2.25rem] items-end gap-1.5 text-sm leading-tight text-slate-300"
    >
      <span>{label}</span>
      {info ? <InfoBadge text={info} /> : null}
    </label>
  );
}
