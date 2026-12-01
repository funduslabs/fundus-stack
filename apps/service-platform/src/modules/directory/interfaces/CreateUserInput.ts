import type { UsersCreateDocument } from "./UsersCreateDocument.ts";

/**
 * What `POST /organization/users` asks for.
 */
export interface CreateUserInput {
  /** The validated request document. */
  readonly document: UsersCreateDocument;
}
