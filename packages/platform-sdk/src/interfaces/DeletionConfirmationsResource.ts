import type { ApiError, RequestOptions } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { DeletionConfirmation } from "./DeletionConfirmation.ts";
import type { DeletionEventType } from "./DeletionEventType.ts";

/**
 * The deletions the calling service confirms, `/deletion-confirmations`, with
 * the service's own credential. `handleDeletionEvent` uses it.
 */
export interface DeletionConfirmationsResource {
  /**
   * `GET /deletion-confirmations/{eventType}`: the deletion that runs for the
   * tenant and the calling service; `404` when none does.
   */
  readonly get: (
    eventType: DeletionEventType,
    options?: RequestOptions,
  ) => Promise<IResult<DeletionConfirmation, ApiError>>;
  /**
   * `POST /deletion-confirmations`: the service has deleted its data. Sending
   * it again changes nothing; `409` when no such deletion runs.
   */
  readonly confirm: (
    eventType: DeletionEventType,
    options?: RequestOptions,
  ) => Promise<IResult<void, ApiError>>;
}
