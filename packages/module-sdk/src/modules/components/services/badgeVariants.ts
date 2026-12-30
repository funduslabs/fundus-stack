import { cva } from "class-variance-authority";
import type { ClassProp } from "class-variance-authority/types";

/** Returns the classes of a `Badge`: a notched outline tag, coloured by `tone` unless it has a dot. */
export const badgeVariants: (
  props?: {
    tone?:
      | "success"
      | "neutral"
      | "data"
      | "accent"
      | "warning"
      | "danger"
      | "info"
      | "external"
      | null
      | undefined;
    hasDot?: boolean | null | undefined;
  } & ClassProp,
) => string = cva(
  [
    // An outline tag with the brand's cut corner; the right side leaves room for the cut.
    "notch inline-flex h-[1.375rem] w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm border border-border bg-surface pr-2 [--notch:0.375rem]",
    "text-sm leading-4 font-medium",
    "[&_svg]:shrink-0 [&_svg:not([data-slot=badge-dot])]:size-3",
  ],
  {
    variants: {
      // Without a dot the label carries the tone; with one the dot does and the label stays neutral.
      // Neutral sits in the "well" material (sunken fill, faint hairline), so inactive states recede.
      tone: {
        neutral: "border-border-subtle bg-surface-sunken text-fg-muted",
        data: "text-data-fg",
        accent: "text-accent-fg",
        success: "text-success-fg",
        warning: "text-warning-fg",
        danger: "text-danger-fg",
        info: "text-info-fg",
        external: "text-external-fg",
      },
      dot: {
        true: "pl-1.5 text-fg",
        false: "pl-2",
      },
    },
    defaultVariants: { tone: "neutral", dot: false },
  },
);
