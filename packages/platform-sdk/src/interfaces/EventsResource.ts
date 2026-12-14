import type { DeliverableEvent } from "./DeliverableEvent.ts";
import type { PublishedEvent } from "./PublishedEvent.ts";

/** Event delivery to the platform (ADR G-0012 §5.3). */
export interface EventsResource {
  /**
   * `POST /events`: delivers an event of the product's outbox with the
   * product credential of the event's tenant. The platform takes the
   * product and the tenant from the token; a credential of another tenant is
   * refused before anything is sent.
   */
  readonly publish: (event: DeliverableEvent) => Promise<PublishedEvent>;
}
