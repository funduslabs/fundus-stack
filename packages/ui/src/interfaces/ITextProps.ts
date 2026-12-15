import { type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import type { textVariants } from "../services/textVariants.ts";

export interface ITextProps extends ComponentProps<"p">, VariantProps<typeof textVariants> {
  readonly as?: "p" | "span" | "div" | "small" | "strong";
}
