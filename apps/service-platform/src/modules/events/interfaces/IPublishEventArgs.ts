import type { IEventsCreateDocument } from "./IEventsCreateDocument.ts";

/**
 * What `publishEvent` accepts.
 */
export interface IPublishEventArgs {
  /** The validated request document. */
  readonly document: IEventsCreateDocument;
  /** `Idempotency-Key`: the id of the producer's outbox entry. */
  readonly idempotencyKey: string;
}
