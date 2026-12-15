import { Slot } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";

export interface LinkProps extends ComponentProps<"a"> {
  /** Style a router link (e.g. `<RouterLink>`) instead of rendering an `<a>`. */
  asChild?: boolean;
  /** `inline` links are underlined so they stand out within text. */
  variant?: "default" | "inline" | "muted";
}

/** A text link. Wrap your router's link component with `asChild`. */
export function Link({ asChild = false, variant = "default", className, ...props }: LinkProps): JSX.Element {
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
