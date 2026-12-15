import type { ComponentProps, JSX } from "react";
import type { IKbdShortcutProps } from "../interfaces/IKbdShortcutProps.ts";
import { cn } from "../services/cn.ts";

/**
 * A single key, rendered as a small keycap.
 *
 * @param props The props of a `<kbd>`, passed on.
 * @returns The keycap.
 */
export function Kbd({ className, ...props }: ComponentProps<"kbd">): JSX.Element {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-sm border border-border bg-control px-1.5",
        "font-sans text-xs font-medium text-fg-muted shadow-[inset_0_-1px_0_0_var(--color-border)]",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A key combination such as ⌘ K.
 *
 * @param props See {@link IKbdShortcutProps}.
 * @returns One keycap per key.
 */
export function KbdShortcut({
  keys,
  isDecorative = false,
  className,
  ...props
}: IKbdShortcutProps): JSX.Element {
  return (
    <kbd
      data-slot="kbd-shortcut"
      aria-hidden={isDecorative || undefined}
      className={cn("inline-flex items-center gap-0.5", className)}
      {...props}
    >
      {keys.map((key) =>
        isDecorative ? (
          <Kbd key={key} data-key={key} className="before:content-[attr(data-key)]" />
        ) : (
          <Kbd key={key}>{key}</Kbd>
        ),
      )}
    </kbd>
  );
}
