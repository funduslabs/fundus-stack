import type { IActor } from "@fundusstack/platform-sdk/core";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * A new user joining teams, inside the transaction that created it.
 */
export interface IJoinTeamsArgs {
  /** The open transaction. */
  readonly transaction: ITenantTransaction;
  /** Id of the user. */
  readonly userId: string;
  /** Teams to join; deleted ones are skipped. */
  readonly teamIds: readonly string[];
  /** Who added the user: the user itself for an invitation, else the caller. */
  readonly actor: IActor;
}
