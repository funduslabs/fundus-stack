import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IDecryptSecret, decryptSecret as decryptSecretResult } from "@fundusstack/server-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * `decryptSecret` of `@fundusstack/server-sdk/secrets`, its error as the error of a request (same code).
 *
 * @param input - The key ring, the encrypted value and what it is bound to.
 * @returns The plaintext, or the error of the decryption.
 */
export function decryptSecret(input: IDecryptSecret): IResult<string, IRequestError> {
  return decryptSecretResult(input);
}
