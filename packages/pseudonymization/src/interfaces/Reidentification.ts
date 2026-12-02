import type { FundusEvent } from "@funduslabs/core";

/** The result of a re-identification. */
export interface Reidentification {
  /** The user id behind the pseudonym. Show it to the requester once; never log or store it. */
  readonly userId: string;
  /**
   * `<event_prefix>.pseudonym_reidentified` with the requester as actor and
   * only the approval id in `data`; write it to the outbox in the same transaction.
   */
  readonly event: FundusEvent<string, { readonly approvalId: string }>;
}
