import type { IAssociatedData } from "@fundusstack/server-sdk/secrets";

/**
 * What the encrypted secret of an authenticator app is bound to: its
 * tenant (or the operator partition) and its row, so the ciphertext does
 * not decrypt in another tenant or for another app.
 *
 * @param tenantId - The tenant of the app, or the operator partition.
 * @param factorId - The id of the app's row.
 * @returns The associated data of the encryption.
 */
export function mfaSecretBindingOf(tenantId: string, factorId: string): IAssociatedData {
  return { tenantId, record: "identity_mfa_factor", id: factorId };
}
