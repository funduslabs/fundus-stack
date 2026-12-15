import { type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import type { textVariants } from "../services/textVariants.ts";

/** Props of {@link Text}. */
export interface ITextProps extends ComponentProps<"p">, VariantProps<typeof textVariants> {
  /** The element to render; `p` by default. */
  readonly as?: "p" | "span" | "div" | "small" | "strong";
}
