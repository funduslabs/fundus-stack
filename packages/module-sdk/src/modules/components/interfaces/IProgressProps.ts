import type { Progress as ProgressPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import type { PROGRESS_TONES } from "../constants/PROGRESS_TONES.ts";

/** Props of {@link Progress}. */
export interface IProgressProps extends ComponentProps<typeof ProgressPrimitive.Root> {
  /** The colour of the bar; `data` by default. */
  readonly tone?: keyof typeof PROGRESS_TONES;
  /** The height of the bar. */
  readonly size?: "sm" | "md";
}
