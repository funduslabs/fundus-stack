import { type RefObject, useEffect, useRef } from "react";
import type { ILoginStep } from "../interfaces/ILoginStep.ts";

/**
 * Moves the focus into a new step, so keyboard and screen reader users
 * follow it. A disabled target (while pending) is retried once the form is
 * enabled again.
 *
 * @param step The current step.
 * @param isPending Whether a request is in progress.
 * @returns The ref of the element that holds the step.
 */
export function useStepFocus(step: ILoginStep, isPending: boolean): RefObject<HTMLDivElement | null> {
  const body = useRef<HTMLDivElement>(null);
  const phase = step.kind === "mfa-enrollment" ? `${step.kind}:${Boolean(step.otpauthUri)}` : step.kind;
  const previousPhase = useRef(phase);
  useEffect(() => {
    if (isPending || previousPhase.current === phase || !body.current) return;
    const target =
      body.current.querySelector<HTMLElement>("[data-autofocus]") ??
      body.current.querySelector<HTMLElement>("input, button");
    target?.focus();
    if (!target || document.activeElement === target) previousPhase.current = phase;
  }, [phase, isPending]);
  return body;
}
