import { type RefObject, useEffect, useRef } from "react";
import type { IMfaMode } from "../interfaces/IMfaMode.ts";

/**
 * Focuses the field of the MFA step's mode once the user switched it.
 *
 * @param mode The current mode.
 * @returns The ref of the form that holds the fields.
 */
export function useModeFocus(mode: IMfaMode): RefObject<HTMLFormElement | null> {
  const form = useRef<HTMLFormElement>(null);
  const initialMode = useRef(mode);
  const hasSwitched = useRef(false);
  useEffect(() => {
    if (mode !== initialMode.current) hasSwitched.current = true;
    if (!hasSwitched.current) return;
    form.current
      ?.querySelector<HTMLInputElement>(mode === "code" ? "input[name=code]" : "input[name=recovery-code]")
      ?.focus();
  }, [mode]);
  return form;
}
