import { cva } from "class-variance-authority";
import type { ClassProp } from "class-variance-authority/types";

/** Returns the classes of a `Toggle` or `ToggleGroupItem` by its `size`, pressed in while it is on. */
export const toggleVariants: (
  props?: {
    size?: "sm" | "md" | null | undefined;
  } & ClassProp,
) => string = cva(
  [
    "inline-flex shrink-0 select-none items-center justify-center gap-1.5 rounded-md border border-transparent font-medium text-fg-muted",
    "transition-[background-color,color,box-shadow,translate] duration-100 hover:bg-hover hover:text-fg focus-ring",
    "disabled:pointer-events-none disabled:opacity-50",
    "data-[state=on]:border-border data-[state=on]:bg-active data-[state=on]:text-fg data-[state=on]:shadow-pressed",
    "[&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      size: {
        sm: "h-8 min-w-8 px-2 text-sm",
        md: "h-9 min-w-9 px-2.5 text-base",
      },
    },
    defaultVariants: { size: "md" },
  },
);
