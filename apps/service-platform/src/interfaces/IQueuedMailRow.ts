/** A row of the mail queue as it is written: the content already encrypted. */
export interface IQueuedMailRow {
  /** Id of the mail. */
  readonly id: string;
  /** The kind of mail. */
  readonly kind: string;
  /** The user or operator it goes to, or null. */
  readonly userId: string | null;
  /** What it is about, or null. */
  readonly topic: string | null;
  /** The encrypted content. */
  readonly content: string;
  /** The language. */
  readonly language: string;
  /** When it expires. */
  readonly expiresAt: Date;
}
