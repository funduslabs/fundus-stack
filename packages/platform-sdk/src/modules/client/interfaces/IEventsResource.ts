import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IDeliverableEvent } from "./IDeliverableEvent.ts";
import type { IPublishedEvent } from "./IPublishedEvent.ts";
import type { IPublishArgs } from "./IPublishArgs.ts";

/** Event delivery to the platform. */
export interface IEventsResource {
  /**
   * `POST /events`: delivers an event of the service's outbox with the
   * token of its service account in the event's tenant. The platform takes
   * the service and the tenant from the token; a credential of another tenant
   * is refused before anything is sent. The platform assigns the event's id;
   * the `id` of `event` is not sent, it is only the default of the
   * `Idempotency-Key`.
   */
  readonly publish: (
    event: IDeliverableEvent,
    options?: IPublishArgs,
  ) => Promise<IResult<IPublishedEvent, IApiError>>;
}
