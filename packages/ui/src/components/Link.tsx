import { Slot } from "radix-ui";
import type { JSX } from "react";
import type { ILinkProps } from "../interfaces/ILinkProps.ts";
import { cn } from "../services/cn.ts";

/**
 * A text link. Wrap your router's link component with `asChild`.
 *
 * @param props See {@link ILinkProps}.
 * @returns The link, or the child element with its styles.
 */
export function Link({ asChild = false, variant = "default", className, ...props }: ILinkProps): JSX.Element {
  const Component = asChild ? Slot.Root : "a";
  return (
    <Component
      data-slot="link"
      className={cn(
        "focus-ring rounded-xs font-medium underline-offset-[3px] transition-colors",
        variant === "default" && "text-accent-fg hover:underline",
        variant === "inline" && "text-accent-fg underline decoration-accent/40 hover:decoration-accent",
        variant === "muted" && "text-fg-muted hover:text-fg",
        className,
      )}
      {...props}
    />
  );
}
