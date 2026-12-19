import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { IUsersCreateDocument } from "./IUsersCreateDocument.ts";

/**
 * What `POST /organization/users` asks for.
 */
export interface ICreateUserArgs {
  /** The validated request document. */
  readonly document: IUsersCreateDocument;
  /** The writes of access that the change runs in its transaction, passed in by the route. */
  readonly access: IAccessOperations;
}
