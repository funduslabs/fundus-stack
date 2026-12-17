import type { Actor } from "@fundusstack/core";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";

/**
 * Where the built-in roles of a new organization are created.
 */
export interface CreateBuiltInRolesInput {
  /** The transaction that creates the organization. */
  readonly transaction: TenantTransaction;
  /** Who creates it: the `actor` of the role events. */
  readonly actor: Actor;
}
