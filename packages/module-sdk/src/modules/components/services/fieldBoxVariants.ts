import { cva } from "class-variance-authority";
import type { ClassProp } from "class-variance-authority/types";

/** The recessed box shared by text inputs, selects and comboboxes. */
export const fieldBoxVariants: (
  props?: {
    size?: "sm" | "md" | "lg" | null | undefined;
  } & ClassProp,
) => string = cva(
  [
    "flex w-full min-w-0 items-center rounded-md border border-border bg-field text-fg shadow-sunken",
    "transition-[border-color,box-shadow] duration-100 hover:border-border-strong",
    "focus-within:border-accent focus-within:inset-ring-1 focus-within:inset-ring-accent focus-within:outline-hidden",
    "has-[[aria-invalid=true]]:border-danger has-[[aria-invalid=true]]:focus-within:inset-ring-danger",
    // Read-only: flat and grey like the page around it, but as readable as before, and still to focus and copy.
    "has-[[readonly]]:bg-surface-sunken has-[[readonly]]:bg-none has-[[readonly]]:shadow-none has-[[readonly]]:not-focus-within:hover:border-border",
    // Its focus shows in grey: the accent colour would promise that one can type.
    "has-[[readonly]]:focus-within:border-fg-muted has-[[readonly]]:focus-within:inset-ring-0",
    "has-disabled:cursor-not-allowed has-disabled:border-border has-disabled:bg-surface-sunken has-disabled:bg-none has-disabled:text-fg-muted has-disabled:hover:border-border",
  ],
  {
    variants: {
      size: {
        sm: "h-8 gap-2 px-2.5 text-sm [&_svg]:size-4",
        md: "h-9 gap-2 px-3 text-base [&_svg]:size-4",
        lg: "h-11 gap-2.5 px-3.5 text-md [&_svg]:size-[1.125rem]",
      },
    },
    defaultVariants: { size: "md" },
  },
);
