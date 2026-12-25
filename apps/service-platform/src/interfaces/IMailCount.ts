/** What counting a mail against its limits gave (`countMail`). */
export interface IMailCount {
  /** How many mails the first limit has in the last 24 hours with this one; `0` when a limit was full. */
  readonly count: number;
  /** How long until the full limits have room again, in milliseconds. */
  readonly waitMs: number;
}
