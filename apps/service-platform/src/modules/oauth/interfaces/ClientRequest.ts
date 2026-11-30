import type { ClientSecretFields } from "../../identity/index.ts";

/**
 * A request of the token or revocation endpoint, which authenticates the client.
 */
export interface ClientRequest {
  /** The form body with the client's id and secret. */
  readonly body: ClientSecretFields;
}
