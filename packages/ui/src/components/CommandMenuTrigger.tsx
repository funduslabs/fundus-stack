import { Search } from "lucide-react";
import { type ComponentProps, type JSX, useEffect, useRef } from "react";
import { cn } from "../services/cn.ts";
import { KbdShortcut } from "./Kbd.tsx";

/** Whether the browser runs on an Apple platform, where the shortcut is ⌘K instead of Ctrl+K. */
function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPhone|iPad|iPod/u.test(navigator.platform || navigator.userAgent);
}

/** The keys that open the command menu on this platform: `["⌘", "K"]` or `["Ctrl", "K"]`. */
export function commandMenuShortcutKeys(): readonly string[] {
  return isApplePlatform() ? ["⌘", "K"] : ["Ctrl", "K"];
}

/**
 * Calls `onToggle` when the user presses ⌘K or Ctrl+K anywhere on the page,
 * instead of the browser's own shortcut.
 */
export function useCommandMenuShortcut(onToggle: () => void): void {
  const latest = useRef(onToggle);
  useEffect(() => {
    latest.current = onToggle;
  });
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      if (event.altKey || event.shiftKey || event.isComposing || event.repeat) return;
      event.preventDefault();
      latest.current();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);
}

export interface CommandMenuTriggerProps extends Omit<ComponentProps<"button">, "children"> {
  /** The button's text and accessible name, e.g. "Search or run a command". */
  label: string;
  /** Keys shown at the end; `commandMenuShortcutKeys()` by default. */
  shortcut?: readonly string[];
}

/**
 * A button that looks like a search field and opens the command menu,
 * with its shortcut. On narrow screens, usually touch screens without the shortcut, only the icon shows.
 */
export function CommandMenuTrigger({
  label,
  shortcut,
  className,
  ...props
}: CommandMenuTriggerProps): JSX.Element {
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
      <KbdShortcut keys={keys} aria-hidden="true" className="ml-auto hidden sm:inline-flex" />
    </button>
  );
}
