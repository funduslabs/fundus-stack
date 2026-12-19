import type { IJwtBearerRequest } from "./IJwtBearerRequest.ts";

/**
 * A jwt-bearer request of the token endpoint.
 */
export interface IIssueDelegatedTokenArgs {
  /** The validated form body. */
  readonly body: IJwtBearerRequest;
}
