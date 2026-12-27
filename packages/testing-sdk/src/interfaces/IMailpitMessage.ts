/**
 * A message as `GET /api/v1/message/{id}` returns it (the fields the steps use).
 */
export interface IMailpitMessage {
  /** Mailpit message id. */
  readonly ID: string;
  /** Subject line. */
  readonly Subject: string;
  /** Recipients. */
  readonly To: readonly { readonly Address: string }[];
  /** Plain-text body. */
  readonly Text: string;
  /** HTML body. */
  readonly HTML: string;
}
