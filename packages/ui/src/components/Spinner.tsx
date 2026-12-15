import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";

export interface SpinnerProps extends Omit<ComponentProps<"svg">, "children"> {
  /**
   * Announced to screen readers. Leave empty when the surrounding element
   * already communicates the busy state (e.g. a loading button).
   */
  label?: string;
}

/** Indeterminate loading indicator. Inherits size (1em) and colour. */
export function Spinner({ label, className, ...props }: SpinnerProps): JSX.Element {
  const svg = (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      data-slot="spinner"
      className={cn("size-[1em] shrink-0 animate-spin", className)}
      {...props}
    >
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.75" />
      <path
        d="M14.25 8A6.25 6.25 0 0 0 8 1.75"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
  if (!label) return svg;
  return (
    <output className="inline-flex">
      {svg}
      <span className="sr-only">{label}</span>
    </output>
  );
}
