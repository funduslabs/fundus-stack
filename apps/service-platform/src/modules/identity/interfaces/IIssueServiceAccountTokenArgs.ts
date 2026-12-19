import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import type { IClientCredentialsRequest } from "./IClientCredentialsRequest.ts";

/**
 * A client credentials request of a service account of the host's tenant.
 */
export interface IIssueServiceAccountTokenArgs {
  /** The validated form body. */
  readonly body: IClientCredentialsRequest;
  /** The service account that is its `client_id`. */
  readonly account: IServiceAccount;
}
