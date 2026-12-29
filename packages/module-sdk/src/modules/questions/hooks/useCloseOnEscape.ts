import { type RefObject, useEffect } from "react";

/**
 * Closes a question with Escape while the focus is inside it. Elsewhere the
 * key belongs to the page.
 *
 * @param panel The element of the question.
 * @param onClose Closes it.
 */
export function useCloseOnEscape(panel: RefObject<HTMLElement | null>, onClose: () => void): void {
  useEffect(() => {
    const element = panel.current;
    function handleKeyDown(event: KeyboardEvent): void {
      // Something inside, such as an open menu, may have used the key already.
      if (event.key === "Escape" && !event.defaultPrevented) onClose();
    }
    element?.addEventListener("keydown", handleKeyDown);
    return () => element?.removeEventListener("keydown", handleKeyDown);
  }, [panel, onClose]);
}
