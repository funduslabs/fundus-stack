import type { IJsonApiResource } from "@fundusstack/server";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";

/**
 * Turns an identity provider into its `identity-providers` resource; the
 * client secret is never part of it. `redirectUri` is the callback of
 * single sign-on on the tenant's address, which admins register at the
 * provider.
 *
 * @param tenant - The tenant of the provider, whose address the redirect URI names.
 * @param provider - The stored provider.
 * @returns The JSON:API resource of the provider.
 */
export function toIdentityProviderResource(tenant: ITenant, provider: IIdentityProvider): IJsonApiResource {
  return {
    type: "identity-providers",
    id: provider.id,
    attributes: {
      name: provider.name,
      issuer: provider.issuer,
      clientId: provider.clientId,
      scopes: provider.scopes,
      emailDomains: provider.emailDomains,
      status: provider.status,
      redirectUri: `${tenantIssuerOf(tenant)}api/platform/v1/auth/sso/callback`,
      clientSecretUpdatedAt: provider.clientSecretUpdatedAt.toISOString(),
      createdAt: provider.createdAt.toISOString(),
      updatedAt: provider.updatedAt.toISOString(),
    },
    links: { self: `/api/platform/v1/identity-providers/${provider.id}` },
  };
}
