/**
 * The parts of an OpenAPI operation object the coverage gate and the
 * contract steps read.
 */
export interface IOperationObject {
  /** The operation's id. */
  readonly operationId?: string;
  /** Its responses by status, possibly `$ref`s. */
  readonly responses?: Readonly<Record<string, unknown>>;
  /** Its security requirements; the document's apply when absent. */
  readonly security?: readonly Readonly<Record<string, unknown>>[];
  /** Its own servers. */
  readonly servers?: readonly { readonly url?: string }[];
  /** The event types it may write to the outbox. */
  readonly "x-fundus-events"?: readonly string[];
}
