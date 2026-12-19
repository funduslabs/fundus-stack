import type { IOAuthClientAuthMethod } from "./IOAuthClientAuthMethod.ts";

/**
 * A client registration (RFC 7591) the flow can use, as the target
 * answered it.
 */
export interface IUsableRegistration {
  /** The client id. */
  readonly clientId: string;
  /** The client secret in plain text; only with a method other than `none`. */
  readonly clientSecret?: string;
  /** When the client secret expires, in seconds since the epoch; `0` or none for never. */
  readonly clientSecretExpiresAt?: number;
  /** The authentication method at the token endpoint. */
  readonly method: IOAuthClientAuthMethod;
}
