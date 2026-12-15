import { FundusError } from "@fundusstack/core";
import { ciphertextVersion } from "./ciphertextVersion.ts";
import type { AssociatedData } from "./interfaces/AssociatedData.ts";

/**
 * The additional authenticated data of AES-256-GCM: the version, the key
 * id and the caller's associated data with sorted keys, so neither the
 * key id nor the binding can be changed without failing decryption.
 */
export function authenticatedDataOf(keyId: string, associatedData: AssociatedData): Buffer {
  const entries = Object.entries(associatedData).toSorted(([left], [right]) => (left < right ? -1 : 1));
  if (entries.length === 0) {
    throw new FundusError(
      "internal",
      "associatedData needs at least one entry, e.g. the tenant and record id.",
    );
  }
  return Buffer.from(JSON.stringify([ciphertextVersion, keyId, entries]), "utf8");
}
