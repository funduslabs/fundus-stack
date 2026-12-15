import { type RefObject, useEffect } from "react";

/**
 * Focuses an element once a condition turns true.
 *
 * @param element The ref of the element.
 * @param shouldFocus The condition.
 */
export function useFocusWhen(element: RefObject<HTMLElement | null>, shouldFocus: boolean): void {
  useEffect(() => {
    if (shouldFocus) element.current?.focus();
  }, [element, shouldFocus]);
}
