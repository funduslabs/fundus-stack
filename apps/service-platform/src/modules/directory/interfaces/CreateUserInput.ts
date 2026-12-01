import type { UsersCreateDocument } from "../../../generated/interfaces/UsersCreateDocument.ts";

/**
 * What `POST /organization/users` asks for.
 */
export interface CreateUserInput {
  /** The validated request document. */
  readonly document: UsersCreateDocument;
}
