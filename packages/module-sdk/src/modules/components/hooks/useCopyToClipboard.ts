import { useEffect, useState } from "react";
import type { ICopyState } from "../interfaces/ICopyState.ts";

/**
 * Copies a value to the clipboard and remembers the outcome; "copied" turns
 * back to "idle" after 1.5 seconds.
 *
 * @param value The text to copy.
 * @param onCopied Called with the value once it is on the clipboard.
 * @returns The state and the function that copies.
 */
export function useCopyToClipboard(
  value: string,
  onCopied: ((value: string) => void) | undefined,
): readonly [ICopyState, () => Promise<void>] {
  const [state, setState] = useState<ICopyState>("idle");
  useEffect(() => {
    if (state !== "copied") return;
    const timeout = setTimeout(() => setState("idle"), 1500);
    return () => clearTimeout(timeout);
  }, [state]);
  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // No clipboard (insecure context) or access denied: say so, never log the value.
      setState("failed");
      return;
    }
    setState("copied");
    onCopied?.(value);
  }
  return [state, copy];
}
