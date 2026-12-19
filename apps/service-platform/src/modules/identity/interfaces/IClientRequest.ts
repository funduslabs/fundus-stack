import type { IClientAuthenticationFields } from "../interfaces/IClientAuthenticationFields.ts";

/**
 * A request of the token or revocation endpoint, which authenticates the client.
 */
export interface IClientRequest {
  /** The form body with the client's authentication. */
  readonly body: IClientAuthenticationFields;
  /** The called endpoint; its URL may be the `aud` of an assertion. */
  readonly endpoint: "token" | "revoke";
}
