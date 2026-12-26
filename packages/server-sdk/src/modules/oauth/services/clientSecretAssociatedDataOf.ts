import type { IAssociatedData } from "../../secrets/interfaces/IAssociatedData.ts";

/**
 * The associated data of a registered client's secret: the tenant, the
 * issuer and the client id, so it works only for that client and tenant.
 *
 * @param tenantId - The tenant that owns the client.
 * @param issuer - The issuer the client is registered at.
 * @param clientId - The id the issuer gave the client.
 * @returns The associated data to encrypt and decrypt the client secret with.
 */
export function clientSecretAssociatedDataOf(
  tenantId: string,
  issuer: string,
  clientId: string,
): IAssociatedData {
  return { tenantId, issuer, clientId, use: "oauth_client_secret" };
}
