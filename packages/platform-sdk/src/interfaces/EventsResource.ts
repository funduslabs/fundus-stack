import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { DeliverableEvent } from "./DeliverableEvent.ts";
import type { PublishedEvent } from "./PublishedEvent.ts";
import type { PublishEventOptions } from "./PublishEventOptions.ts";

/** Event delivery to the platform. */
export interface EventsResource {
  /**
   * `POST /events`: delivers an event of the service's outbox with the
   * token of its service account in the event's tenant. The platform takes
   * the service and the tenant from the token; a credential of another tenant
   * is refused before anything is sent. The platform assigns the event's id;
   * the `id` of `event` is not sent, it is only the default of the
   * `Idempotency-Key`.
   */
  readonly publish: (
    event: DeliverableEvent,
    options?: PublishEventOptions,
  ) => Promise<IResult<PublishedEvent, IApiError>>;
}
