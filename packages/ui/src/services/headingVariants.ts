import { cva } from "class-variance-authority";
import type { ClassProp } from "class-variance-authority/types";

/** Returns the classes of a `Heading` by its visual `size`. */
export const headingVariants: (
  props?: {
    size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | null | undefined;
  } & ClassProp,
) => string = cva("font-display font-medium tracking-display text-fg text-balance", {
  variants: {
    size: {
      sm: "text-md",
      md: "text-lg",
      lg: "text-xl",
      xl: "text-2xl",
      "2xl": "text-3xl",
      "3xl": "text-4xl",
    },
  },
});
