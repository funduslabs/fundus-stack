import { useEffect, useRef } from "react";

/**
 * Calls `onToggle` when the user presses ⌘K or Ctrl+K anywhere on the page,
 * instead of the browser's own shortcut.
 *
 * @param onToggle Opens or closes the command menu.
 */
export function useCommandMenuShortcut(onToggle: () => void): void {
  const latest = useRef(onToggle);
  useEffect(() => {
    latest.current = onToggle;
  });
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      if (event.altKey || event.shiftKey || event.isComposing || event.repeat) return;
      event.preventDefault();
      latest.current();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);
}
