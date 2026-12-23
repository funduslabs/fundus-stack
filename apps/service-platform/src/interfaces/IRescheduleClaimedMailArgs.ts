import type { IClaimedMail } from "./IClaimedMail.ts";

/** A claimed mail that the mail service did not take, and when it is tried again. */
export interface IRescheduleClaimedMailArgs {
  /** The mail and the token of the worker's claim. */
  readonly mail: Pick<IClaimedMail, "tenantId" | "id" | "claimToken">;
  /** When the next attempt is due. */
  readonly nextAttemptAt: Date;
}
