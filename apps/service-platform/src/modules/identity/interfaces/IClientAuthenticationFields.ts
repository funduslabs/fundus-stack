/**
 * The members of an OAuth form body that carry client authentication:
 * `client_id` for public clients, or a signed assertion (`private_key_jwt`).
 */
export interface IClientAuthenticationFields {
  /** The client id. */
  readonly client_id?: string | undefined;
  /** `urn:ietf:params:oauth:client-assertion-type:jwt-bearer`, with `client_assertion`. */
  readonly client_assertion_type?: string | undefined;
  /** The signed client assertion (RFC 7523). */
  readonly client_assertion?: string | undefined;
}
