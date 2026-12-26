import { type Dispatch, type SetStateAction, useEffect } from "react";

/**
 * Opens or closes the example console's command menu when the user presses ⌘K or Ctrl+K.
 *
 * @param setIsOpen Sets whether the command menu is open.
 */
export function usePaletteShortcut(setIsOpen: Dispatch<SetStateAction<boolean>>): void {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setIsOpen((isOpen) => !isOpen);
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [setIsOpen]);
}
