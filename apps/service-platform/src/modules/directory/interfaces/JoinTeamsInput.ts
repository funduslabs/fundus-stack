import type { Actor } from "@fundusstack/core";
import type { TenantTransaction } from "../../../shared/database/index.ts";

/**
 * A new user joining teams, inside the transaction that created it.
 */
export interface JoinTeamsInput {
  /** The open transaction. */
  readonly transaction: TenantTransaction;
  /** Id of the user, `usr_…`. */
  readonly userId: string;
  /** Teams (`tea_…`) to join; deleted ones are skipped. */
  readonly teamIds: readonly string[];
  /** Who added the user: the user itself for an invitation, else the caller. */
  readonly actor: Actor;
}
