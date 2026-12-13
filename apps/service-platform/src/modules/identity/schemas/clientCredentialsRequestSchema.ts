import { z } from "zod";

/**
 * A product's credential for one tenant (ADR G-0012 §5.2). The product
 * authenticates with `client_id` = its slug and the secret referenced
 * in `fundus.config.yaml`, preferably as HTTP Basic.
 *
 * **The tenant is named in `resource`** as
 * `urn:fundus:tenant:<tenantId>` (RFC 8707: the token is meant for the
 * platform API of that tenant). Products know the `tenantId` from the
 * JWT and events, not the tenant host, so the URN is accepted on every
 * host, including the operator address and the internal service address. On a
 * tenant host, `resource` may be omitted and defaults to that tenant;
 * naming another tenant there is `invalid_target`.
 *
 * Issued only while the tenant holds a license of the product in any
 * status, including `expired` and `suspended`, so the product can still
 * handle the end of a license and the purge of the tenant's data
 * (ADR G-0012 §12). Products cache one credential per tenant until
 * shortly before `exp`.
 *
 *
 * The OpenAPI component `ClientCredentialsRequest`.
 */
export const clientCredentialsRequestSchema = z.object({
  grant_type: z.literal("client_credentials"),
  /**
   * @example "urn:fundus:tenant:ten_7Hq2mWc9"
   */
  resource: z.string().regex(new RegExp("^urn:fundus:tenant:[a-z]{3}_[A-Za-z0-9]+$", "u")).optional(),
  /**
   * The product slug, only with `client_secret_post`.
   *
   * @example "mcp-gateway"
   */
  client_id: z.string().optional(),
  /**
   * Only with `client_secret_post`.
   */
  client_secret: z.string().optional(),
});
