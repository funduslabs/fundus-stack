import { z } from "zod";

/**
 * The token types of RFC 8693 a subject token may have: a JWT of this
 * platform or an opaque access token, and a session ID (gateway only).
 */
const SUBJECT_TOKEN_TYPES = [
  "urn:ietf:params:oauth:token-type:access_token",
  "urn:ietf:params:oauth:token-type:jwt",
  "urn:fundus:params:oauth:token-type:session_id",
] as const;

/**
 * A service's JWT for another service, made from the JWT it received
 * (RFC 8693, policy § 9.7 (1)). The service authenticates as its own
 * service account, like for `client_credentials`; the `subject_token` is the
 * JWT whose `aud` is that service. The new JWT keeps `sub` and `tenantId`,
 * names the calling service in `act` and the requested receiver in `aud`.
 *
 * `service-gateway` exchanges the session ID or opaque access token of a
 * client instead (policy § 9.2 (6), § 9.5 (2)): it sends `client_id`
 * `service-gateway` and authenticates with the client certificate of its
 * mutual TLS connection alone (`tls_client_auth`, RFC 8705).
 *
 * The OpenAPI component `TokenExchangeRequest`.
 */
export const tokenExchangeRequestSchema = z.object({
  grant_type: z.literal("urn:ietf:params:oauth:grant-type:token-exchange"),
  /**
   * The JWT the calling service received for a request; for the gateway, the
   * session ID or opaque access token of the client.
   */
  subject_token: z.string().min(1),
  /**
   * `urn:ietf:params:oauth:token-type:access_token` or `urn:ietf:params:oauth:token-type:jwt`;
   * for the gateway also `urn:fundus:params:oauth:token-type:session_id`.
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
   * Optional next to `client_assertion`; `service-gateway` for the gateway.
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
