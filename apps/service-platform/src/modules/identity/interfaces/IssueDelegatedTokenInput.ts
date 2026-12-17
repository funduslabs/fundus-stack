import type { JwtBearerRequest } from "./JwtBearerRequest.ts";

/**
 * A jwt-bearer request of the token endpoint.
 */
export interface IssueDelegatedTokenInput {
  /** The validated form body. */
  readonly body: JwtBearerRequest;
}
