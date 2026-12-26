import type { IActor } from "@fundusstack/platform-sdk/core";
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
  /** Whether the owner is asked once if they want a tour, as a real person is and an invented one is not. */
  readonly isAskedForTour?: boolean;
  /** Who adds it, for the events. */
  readonly actor: IActor;
  /** The steps of the other modules. */
  readonly operations: IDemoOperations;
}
