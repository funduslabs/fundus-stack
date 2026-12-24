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
 * (`platform`, the default), `gateway` for the way out of the gateway, or
 * another service of the installation that the tenant has enabled. A service whose product the tenant disabled still
 * gets a JWT for `platform`, so that it can delete its data.
 *
 * **The service that manages the demos** (`platform.demos.service`) names the
 * installation instead, `urn:fundus:installation`, at the internal address and
 * with `private_key_jwt` only. Its JWT has no `tenantId` and works only for the
 * operations for demos. For every other client this `resource` is
 * `invalid_target`.
 *
 * Services cache one JWT per tenant and receiver until shortly before `exp`.
 *
 * **A service account of a tenant** signs in the same way, with `client_id`
 * its id (UUID), the client secret it created as HTTP Basic or a signed
 * assertion with a public key it registered, at the tenant host or with
 * `resource` naming its tenant. It gets an opaque access token (`fcat_…`)
 * instead of a JWT, without a refresh token, for `audience` `platform` or one
 * product the tenant enabled. The token only works for that receiver.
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
      new RegExp(
        "^urn:fundus:(installation|tenant:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$",
        "u",
      ),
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
