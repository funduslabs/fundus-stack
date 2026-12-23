/** A queued mail that this replica's mail worker claimed for one attempt. */
export interface IClaimedMail {
  /** The tenant, or the operator partition. */
  readonly tenantId: string;
  /** Id of the mail. */
  readonly id: string;
  /** The kind of mail. */
  readonly kind: string;
  /** The encrypted content. */
  readonly content: string;
  /** The language. */
  readonly language: string;
  /** When it expires. */
  readonly expiresAt: Date;
  /** Attempts before this one. */
  readonly attempts: number;
  /** Token of the claim; only it reschedules or deletes the mail. */
  readonly claimToken: string;
  /** When it was written, from which the hand-over is measured. */
  readonly createdAt: Date;
}
