import { type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import type { buttonVariants } from "../services/buttonVariants.ts";

/** Props of {@link Button}. */
export interface IButtonProps
  extends ComponentProps<"button">, Omit<VariantProps<typeof buttonVariants>, "iconOnly"> {
  /** Render the child element (e.g. a router link) with button styles instead of a `<button>`. */
  readonly asChild?: boolean;
  /** Shows a spinner and disables the button while an action runs. */
  readonly isLoading?: boolean;
}
