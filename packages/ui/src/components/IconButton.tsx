import { Slot } from "radix-ui";
import type { JSX } from "react";
import type { IIconButtonProps } from "../interfaces/IIconButtonProps.ts";
import { buttonVariants } from "../services/buttonVariants.ts";
import { cn } from "../services/cn.ts";
import { Spinner } from "./Spinner.tsx";

/**
 * A square button showing only an icon. Defaults to the `ghost` variant.
 *
 * @param props See {@link IIconButtonProps}.
 * @returns The button, with its label as the accessible name.
 */
export function IconButton({
  label,
  icon,
  variant = "ghost",
  size,
  isLoading = false,
  asChild = false,
  disabled,
  className,
  type,
  ...props
}: IIconButtonProps): JSX.Element {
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
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {isLoading ? <Spinner /> : icon}
    </button>
  );
}
