import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import type { ClientCredentialsRequest } from "./ClientCredentialsRequest.ts";

/**
 * A client credentials request of a service account of the host's tenant.
 */
export interface IssueServiceAccountTokenInput {
  /** The validated form body. */
  readonly body: ClientCredentialsRequest;
  /** The service account that is its `client_id`. */
  readonly account: ServiceAccount;
}
