import type { ComponentProps } from "react";
import { cn } from "../lib/cn.ts";

/** A single key, rendered as a small keycap. */
export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-sm border border-border bg-control key-sheen px-1.5",
        "font-sans text-xs font-medium text-fg-muted shadow-[inset_0_-1px_0_0_var(--color-border)]",
        className,
      )}
      {...props}
    />
  );
}

export interface KbdShortcutProps extends Omit<ComponentProps<"kbd">, "children"> {
  /** Keys pressed together, e.g. `["⌘", "K"]`. */
  keys: readonly string[];
}

/** A key combination such as ⌘ K. */
export function KbdShortcut({ keys, className, ...props }: KbdShortcutProps) {
  return (
    <kbd data-slot="kbd-shortcut" className={cn("inline-flex items-center gap-0.5", className)} {...props}>
      {keys.map((key) => (
        <Kbd key={key}>{key}</Kbd>
      ))}
    </kbd>
  );
}
