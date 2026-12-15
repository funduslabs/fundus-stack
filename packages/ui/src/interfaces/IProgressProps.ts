import type { Progress as ProgressPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import type { PROGRESS_TONES } from "../constants/PROGRESS_TONES.ts";

export interface IProgressProps extends ComponentProps<typeof ProgressPrimitive.Root> {
  readonly tone?: keyof typeof PROGRESS_TONES;
  readonly size?: "sm" | "md";
}
