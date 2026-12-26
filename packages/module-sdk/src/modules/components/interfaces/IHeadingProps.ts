import { type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import type { headingVariants } from "../services/headingVariants.ts";

/** Props of {@link Heading}. */
export interface IHeadingProps extends ComponentProps<"h2">, VariantProps<typeof headingVariants> {
  /** Document outline level (h1–h6). Visual size is independent, via `size`. */
  readonly level?: 1 | 2 | 3 | 4 | 5 | 6;
}
