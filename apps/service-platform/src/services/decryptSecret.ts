import { type DecryptSecretInput, decryptSecret as decryptSecretResult } from "@fundusstack/secrets";
import { orThrow } from "./orThrow.ts";

/** `decryptSecret` of `@fundusstack/secrets`, throwing its error. */
export function decryptSecret(input: DecryptSecretInput): string {
  return orThrow(decryptSecretResult(input));
}
