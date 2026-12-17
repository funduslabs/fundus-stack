import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { UsersCreateDocument } from "./UsersCreateDocument.ts";

/**
 * What `POST /organization/users` asks for.
 */
export interface CreateUserInput {
  /** The validated request document. */
  readonly document: UsersCreateDocument;
  /** The writes of access that the change runs in its transaction, passed in by the route. */
  readonly access: AccessOperations;
}
