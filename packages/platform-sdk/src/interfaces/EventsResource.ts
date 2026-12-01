import type { FundusEvent } from "@fundusstack/core";
import type { PublishedEvent } from "./PublishedEvent.ts";

/** Event delivery to the platform (ADR G-0012 §5.3). */
export interface EventsResource {
  /**
   * `POST /events`: delivers an event of the product's outbox with the
   * product credential of the event's tenant. The platform takes `source`
   * and `tenantId` from the token; an event of another tenant is refused
   * before it is sent.
   */
  readonly publish: (event: FundusEvent) => Promise<PublishedEvent>;
}
