import type { H3Event } from "h3";
import type { RequestSpan } from "../../telemetry/interfaces/RequestSpan.ts";
import type { Telemetry } from "../../telemetry/interfaces/Telemetry.ts";
import type { RequestState } from "./RequestState.ts";

/**
 * What {@link runMeasured} needs to run the rest of a request inside its span.
 */
export interface MeasuredRequestInput {
  /** The event of the request. */
  readonly event: H3Event;
  /** Runs the later middlewares and the route. */
  readonly next: () => unknown;
  /** The request state, whose `operationId` is known once the route ran. */
  readonly state: RequestState;
  /** The telemetry of the service. */
  readonly telemetry: Telemetry;
  /** The span started for the request. */
  readonly requestSpan: RequestSpan;
}
