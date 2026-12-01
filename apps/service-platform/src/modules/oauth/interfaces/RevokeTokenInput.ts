import type { RevokeTokenRequestBody } from "./RevokeTokenRequestBody.ts";

/**
 * A request of the revocation endpoint.
 */
export interface RevokeTokenInput {
  /** The validated form body. */
  readonly body: RevokeTokenRequestBody;
}
