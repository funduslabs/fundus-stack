import type { JSX } from "react";
import { READOUT_SIZES } from "../constants/READOUT_SIZES.ts";
import type { IReadoutProps } from "../interfaces/IReadoutProps.ts";
import { cn } from "../services/cn.ts";

/**
 * A recessed display for a live number: requests per second, open sessions,
 * a countdown. Uses tabular monospace figures so values do not jump.
 *
 * @param props See {@link IReadoutProps}.
 * @returns The label and the display with the value, the unit and the indicator.
 */
export function Readout({
  label,
  value,
  unit,
  size = "md",
  indicator,
  className,
  ...props
}: IReadoutProps): JSX.Element {
  return (
    <div data-slot="readout" className={cn("flex min-w-0 flex-col gap-1.5", className)} {...props}>
      <span className="label-caps">{label}</span>
      <span
        className={cn(
          "relative flex items-baseline gap-1.5 rounded-md border border-border-subtle bg-surface-sunken font-mono font-medium text-fg tabular-nums shadow-sunken",
          READOUT_SIZES[size],
        )}
      >
        {value}
        {unit && <span className="text-sm font-normal text-fg-muted">{unit}</span>}
        {indicator && <span className="ml-auto self-center">{indicator}</span>}
      </span>
    </div>
  );
}
