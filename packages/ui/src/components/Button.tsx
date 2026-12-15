import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";
import { Spinner } from "./Spinner.tsx";
import type { ClassProp } from "class-variance-authority/types";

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
    // A button that opens a menu or popover keeps its size: the popup is placed against it while it is pressed.
    "[&[aria-haspopup]]:active:scale-100",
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
          "border-transparent bg-transparent text-fg-muted hover:bg-danger-subtle hover:text-danger-fg active:bg-danger-subtle",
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

export interface ButtonProps
  extends ComponentProps<"button">, Omit<VariantProps<typeof buttonVariants>, "iconOnly"> {
  /** Render the child element (e.g. a router link) with button styles instead of a `<button>`. */
  asChild?: boolean;
  /** Shows a spinner and disables the button while an action runs. */
  loading?: boolean;
}

/**
 * The basic action. `primary` for the one main action of a view, `secondary`
 * for everything else, `ghost` for toolbars, `danger` for destructive actions and `danger-ghost`
 * for quiet destructive actions, e.g. in a table row.
 */
export function Button({
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  className,
  children,
  type,
  ...props
}: ButtonProps): JSX.Element {
  const classes = cn(buttonVariants({ variant, size }), className);
  if (asChild) {
    return (
      <Slot.Root data-slot="button" className={classes} {...props}>
        {children}
      </Slot.Root>
    );
  }
  return (
    <button
      data-slot="button"
      type={type ?? "button"}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}
