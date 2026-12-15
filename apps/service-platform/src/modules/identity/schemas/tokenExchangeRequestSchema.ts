import { z } from "zod";

/** The token types of RFC 8693 that name a JWT of this platform. */
const SUBJECT_TOKEN_TYPES = [
  "urn:ietf:params:oauth:token-type:access_token",
  "urn:ietf:params:oauth:token-type:jwt",
] as const;

/**
 * A service's JWT for another service, made from the JWT it received
 * (RFC 8693, policy § 9.7 (1)). The service authenticates as its own
 * service account, like for `client_credentials`; the `subject_token` is the
 * JWT whose `aud` is that service. The new JWT keeps `sub` and `tenantId`,
 * names the calling service in `act` and the requested receiver in `aud`.
 *
 * The OpenAPI component `TokenExchangeRequest`.
 */
export const tokenExchangeRequestSchema = z.object({
  grant_type: z.literal("urn:ietf:params:oauth:grant-type:token-exchange"),
  /**
   * The JWT the calling service received for a request.
   */
  subject_token: z.string().min(1),
  /**
   * `urn:ietf:params:oauth:token-type:access_token` or `urn:ietf:params:oauth:token-type:jwt`.
   */
  subject_token_type: z.enum(SUBJECT_TOKEN_TYPES),
  /**
   * The slug of the receiver: `platform` or another service of the installation.
   *
   * @example "platform"
   */
  audience: z.string().min(1),
  /**
   * Only `urn:ietf:params:oauth:token-type:access_token` is issued.
   */
  requested_token_type: z.literal("urn:ietf:params:oauth:token-type:access_token").optional(),
  /**
   * Optional next to `client_assertion`.
   */
  client_id: z.string().optional(),
  /**
   * `urn:ietf:params:oauth:client-assertion-type:jwt-bearer`, with `client_assertion`.
   */
  client_assertion_type: z.string().optional(),
  /**
   * The signed assertion of a service with `private_key_jwt` (RFC 7523).
   */
  client_assertion: z.string().optional(),
});
