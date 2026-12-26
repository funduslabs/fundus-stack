import type { IActor } from "@fundusstack/platform-sdk/core";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDemoOperations } from "./IDemoOperations.ts";
import type { IDemoPerson } from "./IDemoPerson.ts";
import type { INewTenant } from "./INewTenant.ts";

/**
 * A new demo with its invented owner.
 */
export interface IInsertDemoTenantArgs {
  /** The transaction of the new demo (`tenant.id`). */
  readonly transaction: ITenantTransaction;
  /** The demo to create, in the phase `filling`. */
  readonly tenant: INewTenant;
  /** Its invented owner. */
  readonly exampleOwner: IDemoPerson;
  /** The slugs of the products it has enabled. */
  readonly products: readonly string[];
  /** Who creates it, for the events. */
  readonly actor: IActor;
  /** The slug of the service that fills it with example data. */
  readonly filler: string;
  /** The steps of the other modules. */
  readonly operations: IDemoOperations;
}
