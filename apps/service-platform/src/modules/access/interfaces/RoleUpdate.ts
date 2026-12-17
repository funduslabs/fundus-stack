import type { Role } from "../../../interfaces/Role.ts";

/**
 * The result of a role update.
 */
export interface RoleUpdate {
  /** The role after the update. */
  readonly role: Role;
  /** Whether anything changed, so relationships were queued. */
  readonly changed: boolean;
}
