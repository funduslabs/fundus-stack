import { Slot } from "radix-ui";
import type { JSX } from "react";
import type { IButtonProps } from "../interfaces/IButtonProps.ts";
import { buttonVariants } from "../services/buttonVariants.ts";
import { cn } from "../services/cn.ts";
import { Spinner } from "./Spinner.tsx";

/**
 * The basic action. `primary` for the one main action of a view, `secondary`
 * for everything else, `ghost` for toolbars, `danger` for destructive actions and `danger-ghost`
 * for quiet destructive actions, e.g. in a table row.
 *
 * @param props See {@link IButtonProps}.
 * @returns The button, or the child element with its styles.
 */
export function Button({
  variant,
  size,
  asChild = false,
  isLoading = false,
  disabled,
  className,
  children,
  type,
  ...props
}: IButtonProps): JSX.Element {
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
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {isLoading && <Spinner />}
      {children}
    </button>
  );
}
