import { Search } from "lucide-react";
import type { JSX } from "react";
import type { ICommandMenuTriggerProps } from "../interfaces/ICommandMenuTriggerProps.ts";
import { cn } from "../services/cn.ts";
import { commandMenuShortcutKeys } from "../services/commandMenuShortcutKeys.ts";
import { isApplePlatform } from "../services/isApplePlatform.ts";
import { KbdShortcut } from "./Kbd.tsx";

/**
 * A button that looks like a search field and opens the command menu,
 * with its shortcut. On narrow screens, usually touch screens without the shortcut, only the icon shows.
 *
 * @param props See {@link ICommandMenuTriggerProps}.
 * @returns The button.
 */
export function CommandMenuTrigger({
  label,
  shortcut,
  className,
  ...props
}: ICommandMenuTriggerProps): JSX.Element {
  const keys = shortcut ?? commandMenuShortcutKeys();
  return (
    <button
      type="button"
      data-slot="command-menu-trigger"
      aria-label={label}
      aria-haspopup="dialog"
      aria-keyshortcuts={isApplePlatform() ? "Meta+K" : "Control+K"}
      className={cn(
        "inline-flex size-8 min-w-0 shrink-0 items-center justify-center gap-2 rounded-md border border-border bg-field text-sm text-fg-muted sm:w-64 sm:justify-start sm:px-2.5",
        "transition-[border-color,color,scale] duration-100 hover:border-border-strong hover:text-fg active:scale-[0.99] focus-ring",
        className,
      )}
      {...props}
    >
      <Search aria-hidden="true" className="size-4 shrink-0" />
      <span className="hidden min-w-0 truncate sm:block">{label}</span>
      <KbdShortcut keys={keys} isDecorative className="ml-auto hidden sm:inline-flex" />
    </button>
  );
}
