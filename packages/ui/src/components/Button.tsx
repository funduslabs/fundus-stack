import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn.ts";
import { Spinner } from "./Spinner.tsx";

export const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap border font-medium",
    "transition-[background-color,border-color,box-shadow,color,translate] duration-100 ease-out",
    "focus-ring active:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary:
          "border-transparent bg-accent bg-linear-to-b from-white/12 to-white/0 text-on-accent shadow-accent hover:bg-accent-hover active:shadow-accent-pressed",
        secondary:
          "border-border bg-control key-sheen text-fg shadow-raised hover:border-border-strong hover:bg-control-hover active:shadow-pressed",
        ghost:
          "border-transparent bg-transparent text-fg-muted hover:bg-hover hover:text-fg active:bg-active",
        danger:
          "border-transparent bg-danger bg-linear-to-b from-white/12 to-white/0 text-white shadow-accent hover:bg-danger-hover active:shadow-accent-pressed",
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
 * for everything else, `ghost` for toolbars, `danger` for destructive actions.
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
}: ButtonProps) {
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
