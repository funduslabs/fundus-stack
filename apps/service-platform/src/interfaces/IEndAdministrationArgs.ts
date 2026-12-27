import type { IActor } from "@fundusstack/platform-sdk/core";
import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * A demo whose administration is taken from everybody.
 */
export interface IEndAdministrationArgs {
  /** The open transaction of the demo. */
  readonly transaction: ITenantTransaction;
  /** Who does it, for the events. */
  readonly actor: IActor;
}
