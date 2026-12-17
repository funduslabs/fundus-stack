import { type EncryptSecretInput, encryptSecret as encryptSecretResult } from "@fundusstack/secrets";
import { orThrow } from "./orThrow.ts";

/** `encryptSecret` of `@fundusstack/secrets`, throwing its error. */
export function encryptSecret(input: EncryptSecretInput): string {
  return orThrow(encryptSecretResult(input));
}
