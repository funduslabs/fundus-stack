/** What a request for help starts with. The person reads and changes it before anything is sent. */
export interface ISupportRequest {
  /** What it is about, in one line. */
  readonly subject?: string | undefined;
  /** The start of the message. */
  readonly message?: string | undefined;
}
