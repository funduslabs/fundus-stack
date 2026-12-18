import type { IResult } from "@fundusstack/core";
import { type IEncryptSecretArgs, encryptSecret as encryptSecretResult } from "@fundusstack/secrets";
import type { IRequestError } from "@fundusstack/server";

/** `encryptSecret` of `@fundusstack/secrets`, its error as the error of a request (same code). */
export function encryptSecret(input: IEncryptSecretArgs): IResult<string, IRequestError> {
  return encryptSecretResult(input);
}
