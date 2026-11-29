/**
 * Normalizes a recovery code as entered: upper case, without spaces and
 * dashes, so `abcde-fghij` and `ABCDEFGHIJ` are the same code.
 */
export function normalizeRecoveryCode(code: string): string {
  return code.toUpperCase().replace(/[\s-]/gu, "");
}
