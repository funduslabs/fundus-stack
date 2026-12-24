import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDemoOperations } from "./IDemoOperations.ts";
import type { IDemoTenantsUpdateDocument } from "./IDemoTenantsUpdateDocument.ts";

/**
 * A hand-over that may have been carried out before.
 */
export interface IRepeatHandOverArgs {
  /** The open transaction of the demo. */
  readonly transaction: ITenantTransaction;
  /** The owner the request names. */
  readonly owner: IDemoTenantsUpdateDocument["data"]["attributes"]["owner"];
  /** The steps of the other modules. */
  readonly operations: IDemoOperations;
}
