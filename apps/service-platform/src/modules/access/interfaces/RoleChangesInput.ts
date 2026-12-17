import type { RolesUpdateDocument } from "./RolesUpdateDocument.ts";
import type { Role } from "../../../interfaces/Role.ts";

/**
 * A role and the update document to compare it with.
 */
export interface RoleChangesInput {
  /** The role as it is. */
  readonly role: Role;
  /** The validated update document. */
  readonly document: RolesUpdateDocument;
}
