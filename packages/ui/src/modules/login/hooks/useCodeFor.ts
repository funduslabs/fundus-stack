import { useState } from "react";

/**
 * The email code entered so far, cleared when a new code was sent: retrying
 * the old one would cost an attempt.
 *
 * @param resendAvailableAt When a new code may be requested; changes with every code sent.
 * @returns The code and the function that sets it.
 */
export function useCodeFor(resendAvailableAt: string | null): readonly [string, (code: string) => void] {
  const [code, setCode] = useState("");
  const [codeFor, setCodeFor] = useState(resendAvailableAt);
  if (codeFor !== resendAvailableAt) {
    setCodeFor(resendAvailableAt);
    setCode("");
  }
  return [code, setCode];
}
