import type { Role } from "../../../interfaces/Role.ts";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { RoleChanges } from "./RoleChanges.ts";

/**
 * Checked changes of a role to store.
 */
export interface RoleChangesWrite {
  /** The open transaction of the request's tenant. */
  readonly transaction: TenantTransaction;
  /** The role before the change. */
  readonly role: Role;
  /** What changes. */
  readonly changes: RoleChanges;
  /** The names of what changes (`name`, `description`, `permissions`), for the event. */
  readonly changed: readonly string[];
}
