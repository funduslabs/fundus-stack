import { z } from "zod";

/**
 * A service's JWT for a user outside a request (RFC 7523 §2.1, policy
 * § 9.7 (2)). The service authenticates as its own service account with
 * `private_key_jwt` only, and presents an assertion it signed with the same
 * keys, whose `sub` is the user and `tenantId` the user's tenant. The
 * platform issues the JWT only while the user delegates to the service, for
 * a receiver the delegation names. The new JWT has the user as `sub`, the
 * calling service in `act` and the receiver as `aud`.
 *
 * The one exception to the delegation is a demo that is being filled with
 * example data: the service that manages the demos gets a JWT, valid 15
 * seconds, for any of its invented people, at the internal address only.
 *
 * The OpenAPI component `JwtBearerRequest`.
 */
export const jwtBearerRequestSchema = z.object({
  grant_type: z.literal("urn:ietf:params:oauth:grant-type:jwt-bearer"),
  /**
   * The JWT the calling service signed: `iss` its slug, `sub` the id of the user, `tenantId`, `aud`, `exp` and `jti`.
   */
  assertion: z.string().min(1),
  /**
   * The slug of the receiver: `platform` or another service of the installation.
   *
   * @example "platform"
   */
  audience: z.string().min(1),
  /**
   * Optional next to `client_assertion`.
   */
  client_id: z.string().optional(),
  /**
   * `urn:ietf:params:oauth:client-assertion-type:jwt-bearer`, with `client_assertion`.
   */
  client_assertion_type: z.string().optional(),
  /**
   * The signed assertion of the service with `private_key_jwt` (RFC 7523).
   */
  client_assertion: z.string().optional(),
});
