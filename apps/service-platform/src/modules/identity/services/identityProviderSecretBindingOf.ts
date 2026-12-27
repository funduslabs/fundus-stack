import type { IAssociatedData } from "@fundusstack/server-sdk/secrets";

/**
 * What the encrypted client secret of an identity provider is bound to: its
 * tenant and its row, so a ciphertext does not decrypt in another tenant or
 * for another provider.
 *
 * @param tenantId - The tenant that owns the provider.
 * @param identityProviderId - The provider, the id of the row.
 * @returns The associated data of the encryption.
 */
export function identityProviderSecretBindingOf(
  tenantId: string,
  identityProviderId: string,
): IAssociatedData {
  return { tenantId, record: "identity_identity_provider", id: identityProviderId };
}
