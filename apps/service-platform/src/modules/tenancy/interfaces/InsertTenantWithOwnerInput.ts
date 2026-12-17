import type { DirectoryOperations } from "../../../interfaces/DirectoryOperations.ts";
import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { RegistryOperations } from "../../../interfaces/RegistryOperations.ts";
import type { Actor } from "@fundusstack/core";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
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
  /** The steps of directory, passed in by the route, command or plugin. */
  readonly directory: DirectoryOperations;
  /** The writes of access, passed in by the route or plugin. */
  readonly access: AccessOperations;
  /** The steps of registry, passed in by the route or plugin. */
  readonly registry: RegistryOperations;
}
