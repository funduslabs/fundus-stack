import { Slot } from "radix-ui";
import type { ComponentProps, JSX, ReactNode } from "react";
import { cn } from "../services/cn.ts";
import { type ButtonProps, buttonVariants } from "./Button.tsx";
import { Spinner } from "./Spinner.tsx";

export interface IconButtonProps extends Omit<ComponentProps<"button">, "children" | "aria-label"> {
  /** Accessible name. Required, because the button shows only an icon. */
  label: string;
  icon: ReactNode;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  loading?: boolean;
  asChild?: boolean;
}

/** A square button showing only an icon. Defaults to the `ghost` variant. */
export function IconButton({
  label,
  icon,
  variant = "ghost",
  size,
  loading = false,
  asChild = false,
  disabled,
  className,
  type,
  ...props
}: IconButtonProps): JSX.Element {
  const classes = cn(buttonVariants({ variant, size, iconOnly: true }), className);
  if (asChild) {
    return (
      <Slot.Root data-slot="icon-button" aria-label={label} className={classes} {...props}>
        {icon}
      </Slot.Root>
    );
  }
  return (
    <button
      data-slot="icon-button"
      type={type ?? "button"}
      aria-label={label}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner /> : icon}
    </button>
  );
}
