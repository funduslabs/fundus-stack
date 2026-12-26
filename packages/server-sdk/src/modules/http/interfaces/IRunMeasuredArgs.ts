import type { H3Event } from "h3";
import type { IRequestSpan } from "./IRequestSpan.ts";
import type { ITelemetry } from "./ITelemetry.ts";

/**
 * What {@link runMeasured} needs to run the rest of a request inside its span.
 */
export interface IRunMeasuredArgs {
  /** The event of the request. */
  readonly event: H3Event;
  /** Runs the later middlewares and the route. */
  readonly next: () => unknown;
  /** The telemetry of the service. */
  readonly telemetry: ITelemetry;
  /** The span started for the request. */
  readonly requestSpan: IRequestSpan;
}
