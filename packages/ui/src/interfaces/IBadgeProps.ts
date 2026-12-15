import { type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import type { badgeVariants } from "../services/badgeVariants.ts";

/** Props of {@link Badge}. */
export interface IBadgeProps extends ComponentProps<"span">, VariantProps<typeof badgeVariants> {
  /** Shows a coloured status dot before the label; `danger` shows a diamond. */
  readonly hasDot?: boolean;
  /** Moves the dot by tone (see `dotMotion`). Off by default; use it where one status needs attention. */
  readonly isAnimated?: boolean;
}
