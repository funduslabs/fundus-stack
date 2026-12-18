import type { IResult } from "@fundusstack/core";
import { type EncryptSecretInput, encryptSecret as encryptSecretResult } from "@fundusstack/secrets";
import type { RequestError } from "@fundusstack/server";

/** `encryptSecret` of `@fundusstack/secrets`, its error as the error of a request (same code). */
export function encryptSecret(input: EncryptSecretInput): IResult<string, RequestError> {
  return encryptSecretResult(input);
}
