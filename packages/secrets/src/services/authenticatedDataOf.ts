import { err, type IError, type IResult, ok } from "@fundusstack/core";
import { ciphertextVersion } from "../constants/ciphertextVersion.ts";
import type { AssociatedData } from "../interfaces/AssociatedData.ts";

/**
 * The additional authenticated data of AES-256-GCM: the version, the key
 * id and the caller's associated data with sorted keys, so neither the
 * key id nor the binding can be changed without failing decryption.
 */
export function authenticatedDataOf(
  keyId: string,
  associatedData: AssociatedData,
): IResult<Buffer, IError<"internal">> {
  const entries = Object.entries(associatedData).toSorted(([left], [right]) => (left < right ? -1 : 1));
  if (entries.length === 0) {
    return err({
      code: "internal",
      detail: "associatedData needs at least one entry, e.g. the tenant and record id.",
    });
  }
  return ok(Buffer.from(JSON.stringify([ciphertextVersion, keyId, entries]), "utf8"));
}
