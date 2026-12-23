/** The waiting mails of one kind in the queue (`readMailQueueStats`). */
export interface IMailQueueKindStats {
  /** The kind of mail. */
  readonly kind: string;
  /** How many mails of the kind wait. */
  readonly waiting: number;
  /** Seconds since the oldest of them was written. */
  readonly oldestAgeSeconds: number;
}
