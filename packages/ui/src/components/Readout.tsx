import type { ComponentProps, JSX, ReactNode } from "react";
import { cn } from "../services/cn.ts";

const sizes = {
  sm: "px-2 py-1 text-base",
  md: "px-2.5 py-1.5 text-lg",
  lg: "px-3 py-2 text-2xl",
} as const;

export interface ReadoutProps extends Omit<ComponentProps<"div">, "children"> {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  size?: keyof typeof sizes;
  /** Status LED in the corner of the display, e.g. for live values. */
  indicator?: ReactNode;
}

/**
 * A recessed display for a live number: requests per second, open sessions,
 * a countdown. Uses tabular monospace figures so values do not jump.
 */
export function Readout({
  label,
  value,
  unit,
  size = "md",
  indicator,
  className,
  ...props
}: ReadoutProps): JSX.Element {
  return (
    <div data-slot="readout" className={cn("flex min-w-0 flex-col gap-1.5", className)} {...props}>
      <span className="label-caps">{label}</span>
      <span
        className={cn(
          "relative flex items-baseline gap-1.5 rounded-md border border-border-subtle bg-surface-sunken font-mono font-medium text-fg tabular-nums shadow-sunken",
          sizes[size],
        )}
      >
        {value}
        {unit && <span className="text-sm font-normal text-fg-muted">{unit}</span>}
        {indicator && <span className="ml-auto self-center">{indicator}</span>}
      </span>
    </div>
  );
}
