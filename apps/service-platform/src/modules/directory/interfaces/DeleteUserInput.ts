import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { EraseUserData } from "./EraseUserData.ts";

/**
 * What `DELETE /organization/users/{id}` asks for.
 */
export interface DeleteUserInput {
  /** Id of the user. */
  readonly userId: string;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
  /** Erases the user's sign-in data, which the identity module owns. */
  readonly eraseSignInData: EraseUserData;
  /** The writes of access that the change runs in its transaction, passed in by the route. */
  readonly access: AccessOperations;
}
