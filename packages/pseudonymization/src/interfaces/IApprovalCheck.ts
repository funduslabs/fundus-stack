import type { IActor } from "@fundusstack/core";

/** What a re-identification approval is checked against. */
export interface IApprovalCheck {
  readonly tenantId: string;
  readonly pseudonym: string;
  readonly requester: IActor;
  readonly now: Date;
  /** Approvals closed before this time (a restore) are refused. */
  readonly validFrom: Date | undefined;
  /** How long after its approval a request can be used. */
  readonly maxAgeMs: number;
}
