import type { IActor } from "@fundusstack/platform-sdk/core";

/** What a re-identification approval is checked against. */
export interface IApprovalCheck {
  /** The tenant of the approval. */
  readonly tenantId: string;
  /** The pseudonym the approval is for. */
  readonly pseudonym: string;
  /** Who asks to re-identify now; must be the approval's requester. */
  readonly requester: IActor;
  /** The time of the check. */
  readonly now: Date;
  /** Approvals closed before this time (a restore) are refused. */
  readonly validFrom: Date | undefined;
  /** How long after its approval a request can be used. */
  readonly maxAgeMs: number;
}
