import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { generateDataKey } from "@fundusstack/server-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { encryptSecret } from "../../../services/encryptSecret.ts";
import type { IEncryptedValue } from "../interfaces/IEncryptedValue.ts";
import type { IEncryptValueArgs } from "../interfaces/IEncryptValueArgs.ts";
import { dataKeyRingOf } from "./dataKeyRingOf.ts";
import { secretBindingOf } from "./secretBindingOf.ts";

/**
 * Encrypts a value with a new data key, and the data key with the key of
 * the tenant.
 *
 * @param input - The key ring of the tenant, the row and the value.
 * @returns Both ciphertexts, or why they could not be made.
 */
export function encryptValue(input: IEncryptValueArgs): IResult<IEncryptedValue, IRequestError> {
  const { keyRing, place, plaintext } = input;
  const key = generateDataKey();
  const ring = dataKeyRingOf(key);
  if (!ring.isOk) return ring;
  const value = encryptSecret({
    keyRing: ring.value,
    plaintext,
    associatedData: secretBindingOf(place, "value"),
  });
  if (!value.isOk) return value;
  const dataKey = encryptSecret({
    keyRing,
    plaintext: key,
    associatedData: secretBindingOf(place, "data_key"),
  });
  return dataKey.isOk ? ok({ value: value.value, dataKey: dataKey.value }) : dataKey;
}
