import type { IResult } from "@fundusstack/core";
import { type IDecryptSecret, decryptSecret as decryptSecretResult } from "@fundusstack/secrets";
import type { RequestError } from "@fundusstack/server";

/** `decryptSecret` of `@fundusstack/secrets`, its error as the error of a request (same code). */
export function decryptSecret(input: IDecryptSecret): IResult<string, RequestError> {
  return decryptSecretResult(input);
}
