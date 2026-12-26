import { Separator as SeparatorPrimitive } from "radix-ui";
import type { JSX } from "react";
import type { ISeparatorProps } from "../interfaces/ISeparatorProps.ts";
import { cn } from "../services/cn.ts";

/**
 * A thin dividing line. Decorative by default.
 *
 * @param props See {@link ISeparatorProps}.
 * @returns The line, with the label in the middle when there is one.
 */
export function Separator({
  orientation = "horizontal",
  decorative = true,
  label,
  className,
  ...props
}: ISeparatorProps): JSX.Element {
  if (label && orientation === "horizontal") {
    return (
      <div data-slot="separator" className={cn("flex items-center gap-3", className)}>
        <SeparatorPrimitive.Root decorative className="h-px flex-1 bg-border" />
        <span className="text-sm text-fg-muted">{label}</span>
        <SeparatorPrimitive.Root decorative className="h-px flex-1 bg-border" />
      </div>
    );
  }
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      orientation={orientation}
      decorative={decorative}
      className={cn(
        "shrink-0 bg-border",
        orientation === "horizontal" ? "h-px w-full" : "h-full w-px self-stretch",
        className,
      )}
      {...props}
    />
  );
}
