import type { IAssociatedData } from "@fundusstack/server-sdk/secrets";

/**
 * What the encrypted private part of a signing key is bound to: its row.
 * Signing keys belong to the installation, not to a tenant.
 *
 * @param keyId - The id of the signing key.
 * @returns The associated data of the encryption.
 */
export function signingKeyBindingOf(keyId: string): IAssociatedData {
  return { record: "signing_key", id: keyId };
}
