import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import type { IClientAuthenticationFields } from "./IClientAuthenticationFields.ts";

/**
 * The service account that is the `client_id` of a request and the form
 * body that must authenticate it.
 */
export interface IAuthenticateServiceAccountClientArgs {
  /** The form body, with the members that carry client authentication. */
  readonly body: IClientAuthenticationFields;
  /** The service account the request names as its client. */
  readonly account: IServiceAccount;
}
