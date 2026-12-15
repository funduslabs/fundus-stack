import type { EventEnvelope } from "@fundusstack/core";

/** The result of a re-identification. */
export interface Reidentification {
  /** The user id behind the pseudonym. Show it to the requester once; never log or store it. */
  readonly userId: string;
  /**
   * `<slug>.pseudonym.reidentified` with the requester as actor and
   * only the approval id in `data`; write it to the outbox in the same transaction.
   */
  readonly event: EventEnvelope<string, { readonly approvalId: string }>;
}
