import { type RefObject, useEffect, useRef } from "react";

/**
 * Moves the focus into the next step of a dialog, to its `[data-autofocus]`
 * element; the dialog itself focuses the first one.
 *
 * @param step The step that shows.
 * @returns The element around the steps.
 */
export function useStepFocus(step: string): RefObject<HTMLDivElement | null> {
  const steps = useRef<HTMLDivElement>(null);
  const focused = useRef(step);
  useEffect(() => {
    if (focused.current === step) return;
    focused.current = step;
    steps.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
  }, [step]);
  return steps;
}
