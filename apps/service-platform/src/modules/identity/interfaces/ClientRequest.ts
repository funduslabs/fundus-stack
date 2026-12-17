import type { ClientAuthenticationFields } from "../interfaces/ClientAuthenticationFields.ts";

/**
 * A request of the token or revocation endpoint, which authenticates the client.
 */
export interface ClientRequest {
  /** The form body with the client's authentication. */
  readonly body: ClientAuthenticationFields;
  /** The called endpoint; its URL may be the `aud` of an assertion. */
  readonly endpoint: "token" | "revoke";
}
