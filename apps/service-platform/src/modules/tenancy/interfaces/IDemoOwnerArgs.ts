import type { IActor } from "@fundusstack/core";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDemoOperations } from "./IDemoOperations.ts";
import type { IDemoPerson } from "./IDemoPerson.ts";

/**
 * An owner to add to a demo: the invented one of a new demo, or the one it is
 * handed over to.
 */
export interface IDemoOwnerArgs {
  /** The transaction of the demo. */
  readonly transaction: ITenantTransaction;
  /** The owner. */
  readonly owner: IDemoPerson;
  /** Who adds it, for the events. */
  readonly actor: IActor;
  /** The steps of the other modules. */
  readonly operations: IDemoOperations;
}
