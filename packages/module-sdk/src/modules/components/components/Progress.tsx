import { Progress as ProgressPrimitive } from "radix-ui";
import type { JSX } from "react";
import { PROGRESS_TONES } from "../constants/PROGRESS_TONES.ts";
import type { IProgressProps } from "../interfaces/IProgressProps.ts";
import { cn } from "../services/cn.ts";

/**
 * A determinate progress bar. Pass `value={null}` for indeterminate. Needs an accessible name.
 *
 * @param props See {@link IProgressProps}.
 * @returns The bar.
 */
export function Progress({
  value,
  max = 100,
  tone = "data",
  size = "md",
  className,
  ...props
}: IProgressProps): JSX.Element {
  const percent = value == null ? null : Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      max={max}
      className={cn(
        "relative w-full overflow-hidden rounded-full bg-surface-sunken shadow-sunken",
        size === "md" ? "h-2" : "h-1",
        className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn(
          "h-full rounded-full transition-[width] duration-300 ease-snappy",
          PROGRESS_TONES[tone],
          percent === null && "w-1/3 animate-shimmer",
        )}
        style={percent === null ? undefined : { width: `${percent}%` }}
      />
    </ProgressPrimitive.Root>
  );
}
