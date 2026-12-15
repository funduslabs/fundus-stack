import { cva } from "class-variance-authority";
import type { ClassProp } from "class-variance-authority/types";

/** Returns the classes of a `Text` by its `size`, `tone` and `weight`. */
export const textVariants: (
  props?: {
    size?: "xs" | "sm" | "base" | "md" | "lg" | null | undefined;
    tone?: "default" | "muted" | "data" | "accent" | "success" | "warning" | "danger" | null | undefined;
    weight?: "regular" | "medium" | "semibold" | null | undefined;
  } & ClassProp,
) => string = cva("", {
  variants: {
    size: {
      xs: "text-xs",
      sm: "text-sm",
      base: "text-base",
      md: "text-md",
      lg: "text-lg",
    },
    tone: {
      default: "text-fg",
      muted: "text-fg-muted",
      data: "text-data-fg",
      accent: "text-accent-fg",
      success: "text-success-fg",
      warning: "text-warning-fg",
      danger: "text-danger-fg",
    },
    weight: {
      regular: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
    },
  },
  defaultVariants: { size: "base", tone: "default" },
});
