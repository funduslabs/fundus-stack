import type { IActor } from "@fundusstack/platform-sdk/core";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IGrant } from "./IGrant.ts";

/**
 * A grant whose code or refresh token was presented a second time.
 */
export interface IRevokeReusedGrantArgs {
  /** The open transaction. */
  readonly transaction: ITenantTransaction;
  /** The grant. */
  readonly grant: IGrant;
  /** Id of the reused code or token. */
  readonly reusedId: string;
  /** Who presented it. */
  readonly actor: IActor;
}
