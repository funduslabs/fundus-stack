import type { EventsCreateDocument } from "./EventsCreateDocument.ts";

/**
 * What `publishEvent` accepts.
 */
export interface PublishEventInput {
  /** The validated request document. */
  readonly document: EventsCreateDocument;
}
