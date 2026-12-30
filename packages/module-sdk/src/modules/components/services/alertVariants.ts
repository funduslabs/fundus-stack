import { cva } from "class-variance-authority";
import type { ClassProp } from "class-variance-authority/types";

/** Returns the classes of an `Alert`: its border, background and icon colour by `tone`. */
export const alertVariants: (
  props?: {
    tone?: "info" | "neutral" | "success" | "warning" | "danger" | "external" | null | undefined;
  } & ClassProp,
) => string = cva("flex items-start gap-3 rounded-lg border p-4 text-base shadow-sunken", {
  variants: {
    tone: {
      neutral: "border-border bg-surface-sunken text-fg [&>svg]:text-fg-muted",
      info: "border-info/25 bg-info-subtle text-fg [&>svg]:text-info",
      success: "border-success/25 bg-success-subtle text-fg [&>svg]:text-success",
      warning: "border-warning/30 bg-warning-subtle text-fg [&>svg]:text-warning",
      danger: "border-danger/25 bg-danger-subtle text-fg [&>svg]:text-danger",
      external: "border-external/25 bg-external-subtle text-fg [&>svg]:text-external",
    },
  },
  defaultVariants: { tone: "neutral" },
});
