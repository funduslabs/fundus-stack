import type { IAssociatedData } from "../../../interfaces/IAssociatedData.ts";

/**
 * The associated data of a registered client's secret: the tenant, the
 * issuer and the client id, so it works only for that client and tenant.
 */
export function clientSecretAssociatedDataOf(
  tenantId: string,
  issuer: string,
  clientId: string,
): IAssociatedData {
  return { tenantId, issuer, clientId, use: "oauth_client_secret" };
}
