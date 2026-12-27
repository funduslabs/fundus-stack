import { cva } from "class-variance-authority";
import type { ClassProp } from "class-variance-authority/types";

/** Returns the classes of a `Button` by its `variant` and `size`, and whether it shows only an icon. */
export const buttonVariants: (
  props?: {
    variant?: "primary" | "secondary" | "ghost" | "danger" | "danger-ghost" | null | undefined;
    size?: "sm" | "md" | "lg" | null | undefined;
    iconOnly?: boolean | null | undefined;
  } & ClassProp,
) => string = cva(
  [
    "relative inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap border font-medium",
    "transition-[background-color,border-color,color,scale] duration-100 ease-out active:scale-[0.985]",
    // A button that opens a menu or popover keeps its size: the popup is placed against it while it is pressed. A dialog is not.
    "[&[aria-haspopup]:not([data-opens=modal])]:active:scale-100",
    "focus-ring disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary:
          "border-transparent bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-hover",
        secondary:
          "border-border bg-control text-fg hover:border-border-strong hover:bg-control-hover active:bg-active",
        ghost:
          "border-transparent bg-transparent text-fg-muted hover:bg-hover hover:text-fg active:bg-active",
        danger: "border-transparent bg-danger text-white hover:bg-danger-hover active:bg-danger-hover",
        "danger-ghost":
          "border-transparent bg-transparent text-fg-muted hover:bg-danger hover:text-white active:bg-danger-hover",
      },
      /*
       * The bottom padding is an optical correction: mixed-case labels on a
       * bevelled face read low when centred exactly, so the label sits 0.5 to
       * 1px higher. Icon-only buttons stay geometrically centred.
       */
      size: {
        sm: "h-8 gap-1.5 rounded-md px-3 pb-px text-sm [&_svg]:size-4",
        md: "h-9 gap-2 rounded-md px-3.5 pb-0.5 text-base [&_svg]:size-4",
        lg: "h-11 gap-2 rounded-lg px-5 pb-0.5 text-md [&_svg]:size-[1.125rem]",
      },
      iconOnly: {
        true: "p-0",
        false: "",
      },
    },
    compoundVariants: [
      { iconOnly: true, size: "sm", className: "w-8" },
      { iconOnly: true, size: "md", className: "w-9" },
      { iconOnly: true, size: "lg", className: "w-11" },
    ],
    defaultVariants: { variant: "secondary", size: "md", iconOnly: false },
  },
);
