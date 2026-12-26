import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import type { IMailBatch } from "../../../interfaces/IMailBatch.ts";
import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { IRegistryOperations } from "../../../interfaces/IRegistryOperations.ts";
import type { IActor } from "@fundusstack/platform-sdk/core";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewTenant } from "./INewTenant.ts";

/**
 * A new tenant with the address of its first owner.
 */
export interface IInsertTenantWithOwnerArgs {
  /** The transaction of the new tenant (`tenant.id`). */
  readonly transaction: ITenantTransaction;
  /** The tenant to create. */
  readonly tenant: INewTenant;
  /** Who gets the owner invitation. */
  readonly ownerEmail: string;
  /** Who creates the tenant: the `actor` of its events. */
  readonly actor: IActor;
  /** The mails of the change, opened before its transaction; the owner invitation is queued in it. */
  readonly mails: IMailBatch;
  /** The steps of directory, passed in by the route, command or plugin. */
  readonly directory: IDirectoryOperations;
  /** The writes of access, passed in by the route or plugin. */
  readonly access: IAccessOperations;
  /** The steps of registry, passed in by the route or plugin. */
  readonly registry: IRegistryOperations;
}
