import { useRef } from "react";

/**
 * Gives focus back when a dialog closes that was opened from a button
 * outside it (WCAG 2.4.3): to that button, or, when the change replaced it,
 * to the first button of its card or table row, or, when the row is gone
 * too (a filtered list), to the page's `[data-return-focus]` control.
 */
export function useReturnFocus() {
  const opener = useRef<{ element: HTMLElement; container: HTMLElement | null } | undefined>(undefined);
  return {
    onOpenAutoFocus: () => {
      const element = document.activeElement;
      opener.current =
        element instanceof HTMLElement && element !== document.body
          ? { element, container: element.closest<HTMLElement>("[data-product], tr") }
          : undefined;
    },
    onCloseAutoFocus: (event: Event) => {
      const saved = opener.current;
      opener.current = undefined;
      if (saved === undefined) return;
      const target = saved.element.isConnected
        ? saved.element
        : saved.container?.isConnected === true
          ? saved.container.querySelector<HTMLElement>("button")
          : document.querySelector<HTMLElement>("[data-return-focus]");
      if (target === null) return;
      event.preventDefault();
      target.focus();
    },
  };
}
