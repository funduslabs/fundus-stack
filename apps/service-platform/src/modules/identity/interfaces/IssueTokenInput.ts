import type { TokenRequestBody } from "../../../generated/interfaces/TokenRequestBody.ts";

/**
 * A request of the token endpoint.
 */
export interface IssueTokenInput {
  /** The validated form body. */
  readonly body: TokenRequestBody;
}
