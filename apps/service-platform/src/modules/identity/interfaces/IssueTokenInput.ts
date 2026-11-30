import type { ClientCredentialsRequest } from "../../../generated/interfaces/ClientCredentialsRequest.ts";

/**
 * A client credentials request of the token endpoint.
 */
export interface IssueTokenInput {
  /** The validated form body. */
  readonly body: ClientCredentialsRequest;
}
