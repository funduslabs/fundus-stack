import { z } from "zod";

/**
 * A service's JWT for itself and one tenant (policy § 9.7 (3)). The
 * service authenticates as its own service account: `client_id` is its slug,
 * and it sends the secret referenced in `fundus.config.yaml` as HTTP Basic
 * or a signed assertion with the keys configured for it.
 *
 * **The tenant is named in `resource`** as
 * `urn:fundus:tenant:<tenantId>` (RFC 8707: the token is meant for the
 * tenant). Services know the `tenantId` from the JWT and events, not the
 * tenant host, so the URN is accepted on every host, including the operator
 * address and the internal service address. On a tenant host, `resource`
 * may be omitted and defaults to that tenant; naming another tenant there is
 * `invalid_target`.
 *
 * **The receiver is named in `audience`**: the slug of the platform
 * (`platform`, the default) or of another service of the installation that
 * the tenant has enabled. A service whose product the tenant disabled still
 * gets a JWT for `platform`, so that it can delete its data.
 *
 * Services cache one JWT per tenant and receiver until shortly before `exp`.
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
   * The slug of the receiver; `platform` when left out.
   *
   * @example "platform"
   */
  audience: z.string().min(1).optional(),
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
