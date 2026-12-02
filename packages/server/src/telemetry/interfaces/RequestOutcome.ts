import type { RequestSpan } from "./RequestSpan.ts";
import type { Telemetry } from "./Telemetry.ts";

/**
 * How one request ended, for {@link endRequestSpan}.
 */
export interface RequestOutcome {
  /** The telemetry of the service. */
  readonly telemetry: Telemetry;
  /** The span started for the request. */
  readonly requestSpan: RequestSpan;
  /** The status of the response, also of errors. */
  readonly status: number;
  /** The `operationId` of the route, when one matched. */
  readonly operationId: string | undefined;
}
