import type { IProvisionUser } from "./IProvisionUser.ts";
import type { ISsoCallbackQuery } from "./ISsoCallbackQuery.ts";

/**
 * What `getSsoCallbackHandler` reads from the request, and the provisioning the route passes in.
 */
export interface IGetSsoCallbackRequest {
  /** The validated query. */
  readonly query: ISsoCallbackQuery;
  /** Creates an unknown user (directory's `provisionUser`). */
  readonly provisionUser: IProvisionUser;
}
