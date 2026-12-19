import type { IClientCredentialsRequest } from "./IClientCredentialsRequest.ts";

/**
 * A client credentials request of the token endpoint.
 */
export interface IIssueServiceTokenArgs {
  /** The validated form body. */
  readonly body: IClientCredentialsRequest;
}
