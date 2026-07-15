import type { ButtonHTMLAttributes } from "react";

function cn(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
}

export function Button({ className, variant = "primary", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-lg px-5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" &&
          "bg-teal-600 text-white hover:bg-teal-500 active:bg-teal-700",
        variant === "secondary" &&
          "border border-border bg-surface-raised text-slate-100 hover:bg-slate-700/40",
        className,
      )}
      {...props}
    />
  );
}
