import type { OpenAccessTokenInput } from "./OpenAccessTokenInput.ts";

/**
 * Names one OAuth access token of a tenant and the time it must still be
 * open at.
 */
export interface OAuthAccessTokenOfTenantInput extends OpenAccessTokenInput {
  /** The tenant of the token. */
  readonly tenantId: string;
}
