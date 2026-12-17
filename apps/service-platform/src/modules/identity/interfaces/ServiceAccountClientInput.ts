import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import type { ClientAuthenticationFields } from "./ClientAuthenticationFields.ts";

/**
 * The service account that is the `client_id` of a request and the form
 * body that must authenticate it.
 */
export interface ServiceAccountClientInput {
  /** The form body, with the members that carry client authentication. */
  readonly body: ClientAuthenticationFields;
  /** The service account the request names as its client. */
  readonly account: ServiceAccount;
}
