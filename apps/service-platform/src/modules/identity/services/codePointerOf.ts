import type { IMfaCode } from "../interfaces/IMfaCode.ts";

/**
 * The member of an `mfa-codes` document that holds the code.
 *
 * @param input - The attributes of the document, telling which kind of code was sent.
 * @returns The JSON pointer for an error about the code.
 */
export function codePointerOf(input: IMfaCode): string {
  if (input.code !== undefined) return "/data/attributes/code";
  return input.recoveryCode === undefined ? "/data/attributes" : "/data/attributes/recoveryCode";
}
