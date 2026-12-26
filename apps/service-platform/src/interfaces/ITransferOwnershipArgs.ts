import type { IActor } from "@fundusstack/platform-sdk/core";
import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * The new and only owner of a demo.
 */
export interface ITransferOwnershipArgs {
  /** The open transaction of the demo. */
  readonly transaction: ITenantTransaction;
  /** The user who becomes the owner. */
  readonly userId: string;
  /** Who does it, for the events. */
  readonly actor: IActor;
}
