import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";

/**
 * Inline code, identifiers and IDs.
 *
 * @param props The props of a `<code>`, passed on.
 * @returns The code.
 */
export function Code({ className, ...props }: ComponentProps<"code">): JSX.Element {
  return (
    <code
      data-slot="code"
      className={cn(
        "rounded-sm border border-border-subtle bg-surface-sunken px-1 py-px font-mono text-[0.9em] text-fg",
        className,
      )}
      {...props}
    />
  );
}
