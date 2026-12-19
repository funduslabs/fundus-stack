import type { IRole } from "../../../interfaces/IRole.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRoleChanges } from "./IRoleChanges.ts";

/**
 * Checked changes of a role to store.
 */
export interface IRoleChangesWrite {
  /** The open transaction of the request's tenant. */
  readonly transaction: ITenantTransaction;
  /** The role before the change. */
  readonly role: IRole;
  /** What changes. */
  readonly changes: IRoleChanges;
  /** The names of what changes (`name`, `description`, `permissions`), for the event. */
  readonly changed: readonly string[];
}
