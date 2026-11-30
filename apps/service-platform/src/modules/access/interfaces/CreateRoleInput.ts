import type { RolesCreateDocument } from "../../../generated/interfaces/RolesCreateDocument.ts";

/**
 * A role to create from the request document.
 */
export interface CreateRoleInput {
  /** The validated request document. */
  readonly document: RolesCreateDocument;
}
