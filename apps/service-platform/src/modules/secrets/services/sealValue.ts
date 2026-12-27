import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ISealedValue } from "../interfaces/ISealedValue.ts";
import type { ISealingKeys } from "../interfaces/ISealingKeys.ts";
import type { ISealValueArgs } from "../interfaces/ISealValueArgs.ts";
import { encryptValue } from "./encryptValue.ts";
import { valueHmacOf } from "./valueHmacOf.ts";

/**
 * Prepares a value for its row: encrypts it and makes its HMAC.
 *
 * @param keys - The keys of the tenant (`readSealingKeys`).
 * @param input - The row and the value.
 * @returns The ciphertexts and the HMAC, or why they could not be made.
 */
export function sealValue(keys: ISealingKeys, input: ISealValueArgs): IResult<ISealedValue, IRequestError> {
  const { place, plaintext } = input;
  const encrypted = encryptValue({ keyRing: keys.keyRing, place, plaintext });
  if (!encrypted.isOk) return encrypted;
  const valueHmac = valueHmacOf({ key: keys.hmacKey, secretId: place.secretId, plaintext });
  return ok({ ...encrypted.value, valueHmac });
}
