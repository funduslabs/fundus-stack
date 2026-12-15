import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";

/** A single key, rendered as a small keycap. */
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

export interface KbdShortcutProps extends Omit<ComponentProps<"kbd">, "children"> {
  /** Keys pressed together, e.g. `["⌘", "K"]`. */
  keys: readonly string[];
  /**
   * A hint inside a control that is named by its own text, such as a
   * search button: the keys are hidden from assistive technology and drawn
   * as generated content, so they are not part of the control's visible
   * label (WCAG 2.5.3, Label in Name). Describe the shortcut with
   * `aria-keyshortcuts` on the control instead.
   */
  decorative?: boolean;
}

/** A key combination such as ⌘ K. */
export function KbdShortcut({
  keys,
  decorative = false,
  className,
  ...props
}: KbdShortcutProps): JSX.Element {
  return (
    <kbd
      data-slot="kbd-shortcut"
      aria-hidden={decorative || undefined}
      className={cn("inline-flex items-center gap-0.5", className)}
      {...props}
    >
      {keys.map((key) =>
        decorative ? (
          <Kbd key={key} data-key={key} className="before:content-[attr(data-key)]" />
        ) : (
          <Kbd key={key}>{key}</Kbd>
        ),
      )}
    </kbd>
  );
}
