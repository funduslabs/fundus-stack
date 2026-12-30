import { ChevronRight } from "lucide-react";
import { Slot } from "radix-ui";
import { type JSX, useContext } from "react";
import type { ILinkProps } from "../interfaces/ILinkProps.ts";
import { AlertContext } from "../providers/AlertContext.ts";
import { cn } from "../services/cn.ts";

/**
 * A text link. Wrap your router's link component with `asChild`.
 *
 * In the body of a table it looks like text, also under the mouse: there the row is what a
 * user clicks, and the link serves the keyboard and opening a new tab.
 *
 * In an `Alert` it has the colour of the text, since the accent clashes with the coloured
 * background, and a chevron after it shows that it is a link.
 *
 * @param props See {@link ILinkProps}.
 * @returns The link, or the child element with its styles.
 */
export function Link({
  asChild = false,
  variant = "default",
  className,
  children,
  ...props
}: ILinkProps): JSX.Element {
  const isInAlert = useContext(AlertContext);
  const Component = asChild ? Slot.Root : "a";
  return (
    <Component
      data-slot="link"
      className={cn(
        "focus-ring rounded-xs font-medium underline-offset-[3px] transition-colors",
        variant === "default" &&
          "text-accent-fg hover:underline in-data-[slot=table-body]:text-fg in-data-[slot=table-body]:hover:text-fg in-data-[slot=table-body]:hover:no-underline",
        variant === "inline" && "text-accent-fg underline decoration-accent/40 hover:decoration-accent",
        variant === "muted" && "text-fg-muted hover:text-fg",
        isInAlert && "inline-flex items-center gap-0.5 text-fg no-underline hover:underline",
        className,
      )}
      {...props}
    >
      <Slot.Slottable>{children}</Slot.Slottable>
      {isInAlert && <ChevronRight aria-hidden="true" className="size-3.5 shrink-0" />}
    </Component>
  );
}
