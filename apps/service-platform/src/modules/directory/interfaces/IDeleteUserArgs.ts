import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { IEraseUserData } from "./IEraseUserData.ts";

/**
 * What `DELETE /organization/users/{id}` asks for.
 */
export interface IDeleteUserArgs {
  /** Id of the user. */
  readonly userId: string;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
  /** Erases the user's sign-in data, which the identity module owns. */
  readonly eraseSignInData: IEraseUserData;
  /** The writes of access that the change runs in its transaction, passed in by the route. */
  readonly access: IAccessOperations;
}
