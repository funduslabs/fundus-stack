import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { CIPHERTEXT_VERSION } from "../constants/CIPHERTEXT_VERSION.ts";
import type { IAssociatedData } from "../interfaces/IAssociatedData.ts";

/**
 * The additional authenticated data of AES-256-GCM: the version, the key
 * id and the caller's associated data with sorted keys, so neither the
 * key id nor the binding can be changed without failing decryption.
 *
 * @param keyId - The id of the key that encrypts or decrypts, bound into the data.
 * @param associatedData - The record binding of the secret, e.g. tenant and record id; at least one entry.
 * @returns The bytes to pass to GCM as additional authenticated data, or `internal` when `associatedData` is empty.
 */
export function authenticatedDataOf(
  keyId: string,
  associatedData: IAssociatedData,
): IResult<Buffer, IError<"internal">> {
  const entries = Object.entries(associatedData).toSorted(([left], [right]) => (left < right ? -1 : 1));
  if (entries.length === 0) {
    return err({
      code: "internal",
      detail: "associatedData needs at least one entry, e.g. the tenant and record id.",
    });
  }
  return ok(Buffer.from(JSON.stringify([CIPHERTEXT_VERSION, keyId, entries]), "utf8"));
}
