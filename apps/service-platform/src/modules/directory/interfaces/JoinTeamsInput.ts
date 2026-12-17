import type { Actor } from "@fundusstack/core";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";

/**
 * A new user joining teams, inside the transaction that created it.
 */
export interface JoinTeamsInput {
  /** The open transaction. */
  readonly transaction: TenantTransaction;
  /** Id of the user. */
  readonly userId: string;
  /** Teams to join; deleted ones are skipped. */
  readonly teamIds: readonly string[];
  /** Who added the user: the user itself for an invitation, else the caller. */
  readonly actor: Actor;
}
