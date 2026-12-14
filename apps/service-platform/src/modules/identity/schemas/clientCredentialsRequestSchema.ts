import { z } from "zod";

/**
 * A product's credential for one tenant (ADR G-0012 §5.2). The product
 * authenticates with `client_id` = its slug and the secret referenced
 * in `fundus.config.yaml` as HTTP Basic.
 *
 * **The tenant is named in `resource`** as
 * `urn:fundus:tenant:<tenantId>` (RFC 8707: the token is meant for the
 * platform API of that tenant). Products know the `tenantId` from the
 * JWT and events, not the tenant host, so the URN is accepted on every
 * host, including the operator address and the internal service address. On a
 * tenant host, `resource` may be omitted and defaults to that tenant;
 * naming another tenant there is `invalid_target`.
 *
 * Issued only while the product is enabled for the tenant. Products cache
 * one credential per tenant until shortly before `exp`.
 *
 *
 * The OpenAPI component `ClientCredentialsRequest`.
 */
export const clientCredentialsRequestSchema = z.object({
  grant_type: z.literal("client_credentials"),
  /**
   * @example "urn:fundus:tenant:019a2f64-7c1e-7b3a-9f2d-5c8e1a4b6d70"
   */
  resource: z
    .string()
    .regex(
      new RegExp("^urn:fundus:tenant:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$", "u"),
    )
    .optional(),
  /**
   * Optional next to `client_assertion`.
   */
  client_id: z.string().optional(),
  /**
   * `urn:ietf:params:oauth:client-assertion-type:jwt-bearer`, with `client_assertion`.
   */
  client_assertion_type: z.string().optional(),
  /**
   * The signed assertion of a client with `private_key_jwt` (RFC 7523).
   */
  client_assertion: z.string().optional(),
});
