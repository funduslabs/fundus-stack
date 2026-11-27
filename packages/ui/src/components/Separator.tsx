import { Separator as SeparatorPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn.ts";

export interface SeparatorProps extends ComponentProps<typeof SeparatorPrimitive.Root> {
  /** Optional text in the middle of a horizontal separator, e.g. "or". */
  label?: ReactNode;
}

/** A thin dividing line. Decorative by default. */
export function Separator({
  orientation = "horizontal",
  decorative = true,
  label,
  className,
  ...props
}: SeparatorProps) {
  if (label && orientation === "horizontal") {
    return (
      <div data-slot="separator" className={cn("flex items-center gap-3", className)}>
        <SeparatorPrimitive.Root
          decorative
          className="h-px flex-1 bg-(--fui-engrave) shadow-[0_1px_0_0_var(--fui-lip)]"
        />
        <span className="text-sm text-fg-muted">{label}</span>
        <SeparatorPrimitive.Root
          decorative
          className="h-px flex-1 bg-(--fui-engrave) shadow-[0_1px_0_0_var(--fui-lip)]"
        />
      </div>
    );
  }
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      orientation={orientation}
      decorative={decorative}
      className={cn(
        "shrink-0 bg-(--fui-engrave)",
        orientation === "horizontal"
          ? "h-px w-full shadow-[0_1px_0_0_var(--fui-lip)]"
          : "h-full w-px self-stretch shadow-[1px_0_0_0_var(--fui-lip)]",
        className,
      )}
      {...props}
    />
  );
}
