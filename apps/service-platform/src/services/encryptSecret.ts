import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IEncryptSecretArgs, encryptSecret as encryptSecretResult } from "@fundusstack/secrets";
import type { IRequestError } from "@fundusstack/server";

/**
 * `encryptSecret` of `@fundusstack/secrets`, its error as the error of a request (same code).
 *
 * @param input - The key ring, the plaintext and what the ciphertext is bound to.
 * @returns The ciphertext, or the error of the encryption.
 */
export function encryptSecret(input: IEncryptSecretArgs): IResult<string, IRequestError> {
  return encryptSecretResult(input);
}
