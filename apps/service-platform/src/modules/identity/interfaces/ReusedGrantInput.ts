import type { Actor } from "@fundusstack/core";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Grant } from "./Grant.ts";

/**
 * A grant whose code or refresh token was presented a second time.
 */
export interface ReusedGrantInput {
  /** The open transaction. */
  readonly transaction: TenantTransaction;
  /** The grant. */
  readonly grant: Grant;
  /** Id of the reused code or token. */
  readonly reusedId: string;
  /** Who presented it. */
  readonly actor: Actor;
}
