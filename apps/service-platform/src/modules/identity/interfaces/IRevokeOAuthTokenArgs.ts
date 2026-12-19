import type { IRevokeTokenRequestBody } from "./IRevokeTokenRequestBody.ts";

/**
 * A request of the revocation endpoint.
 */
export interface IRevokeOAuthTokenArgs {
  /** The validated form body. */
  readonly body: IRevokeTokenRequestBody;
}
