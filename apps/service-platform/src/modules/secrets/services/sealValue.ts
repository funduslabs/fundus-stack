import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IDatabaseContext } from "../../../interfaces/IDatabaseContext.ts";
import { keyRingOf } from "../../../services/keyRingOf.ts";
import type { ISealedValue } from "../interfaces/ISealedValue.ts";
import type { ISealValueArgs } from "../interfaces/ISealValueArgs.ts";
import { encryptValue } from "./encryptValue.ts";
import { hmacKeyOf } from "./hmacKeyOf.ts";
import { valueHmacOf } from "./valueHmacOf.ts";

/**
 * Prepares a value for its row: encrypts it and makes its HMAC. It reads
 * the keys, so it runs before the transaction that stores the value.
 *
 * @param context - The trace of the work.
 * @param input - The row and the value.
 * @returns The ciphertexts and the HMAC, or why a key cannot be read.
 */
export async function sealValue(
  context: IDatabaseContext,
  input: ISealValueArgs,
): Promise<IResult<ISealedValue, IRequestError>> {
  const { place, plaintext } = input;
  const keyRing = await keyRingOf(place.tenantId);
  if (!keyRing.isOk) return keyRing;
  const key = await hmacKeyOf(context, place.tenantId);
  if (!key.isOk) return key;
  const encrypted = encryptValue({ keyRing: keyRing.value, place, plaintext });
  if (!encrypted.isOk) return encrypted;
  const valueHmac = valueHmacOf({ key: key.value, secretId: place.secretId, plaintext });
  return ok({ ...encrypted.value, valueHmac });
}
