import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IDeletionConfirmation } from "./IDeletionConfirmation.ts";
import type { IDeletionEventType } from "./IDeletionEventType.ts";

/**
 * The deletions the calling service confirms, `/deletion-confirmations`, with
 * the service's own credential. `handleDeletionEvent` uses it.
 */
export interface IDeletionConfirmationsResource {
  /**
   * `GET /deletion-confirmations/{id}`: the deletion that runs for the
   * tenant and the calling service; `404` when none does.
   */
  readonly get: (
    eventType: IDeletionEventType,
    options?: IRequestSettings,
  ) => Promise<IResult<IDeletionConfirmation, IApiError>>;
  /**
   * `POST /deletion-confirmations`: the service has deleted its data. Sending
   * it again changes nothing; `409` when no such deletion runs.
   */
  readonly confirm: (
    eventType: IDeletionEventType,
    options?: IRequestSettings,
  ) => Promise<IResult<void, IApiError>>;
}
