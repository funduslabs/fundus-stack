import type { RevokeTokenRequestBody } from "../../../generated/interfaces/RevokeTokenRequestBody.ts";

/**
 * A request of the revocation endpoint.
 */
export interface RevokeTokenInput {
  /** The validated form body. */
  readonly body: RevokeTokenRequestBody;
}
