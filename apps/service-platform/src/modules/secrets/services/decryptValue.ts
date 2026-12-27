import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { decryptSecret } from "../../../services/decryptSecret.ts";
import type { IDecryptValueArgs } from "../interfaces/IDecryptValueArgs.ts";
import { dataKeyRingOf } from "./dataKeyRingOf.ts";
import { secretBindingOf } from "./secretBindingOf.ts";

/**
 * Decrypts the stored value of a secret.
 *
 * @param input - The key ring of the tenant, the row and the ciphertexts.
 * @returns The value, or why it cannot be read.
 */
export function decryptValue(input: IDecryptValueArgs): IResult<string, IRequestError> {
  const { keyRing, place, encrypted } = input;
  const dataKey = decryptSecret({
    keyRing,
    ciphertext: encrypted.dataKey,
    associatedData: secretBindingOf(place, "data_key"),
  });
  if (!dataKey.isOk) return dataKey;
  const ring = dataKeyRingOf(dataKey.value);
  if (!ring.isOk) return ring;
  return decryptSecret({
    keyRing: ring.value,
    ciphertext: encrypted.value,
    associatedData: secretBindingOf(place, "value"),
  });
}
