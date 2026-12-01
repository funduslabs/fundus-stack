import type { MfaCodeInput } from "../interfaces/MfaCodeInput.ts";

/**
 * The member of an `mfa-codes` document that holds the code.
 */
export function codePointerOf(input: MfaCodeInput): string {
  if (input.code !== undefined) return "/data/attributes/code";
  return input.recoveryCode === undefined ? "/data/attributes" : "/data/attributes/recoveryCode";
}
