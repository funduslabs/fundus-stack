import type { Actor } from "@fundusstack/core";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { NewTenant } from "./NewTenant.ts";

/**
 * A new tenant with the address of its first owner.
 */
export interface InsertTenantWithOwnerInput {
  /** The transaction of the new tenant (`tenant.id`). */
  readonly transaction: TenantTransaction;
  /** The tenant to create. */
  readonly tenant: NewTenant;
  /** Who gets the owner invitation. */
  readonly ownerEmail: string;
  /** Who creates the tenant: the `actor` of its events. */
  readonly actor: Actor;
}
