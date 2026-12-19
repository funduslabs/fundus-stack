import type { IRequestSpan } from "./IRequestSpan.ts";
import type { ITelemetry } from "./ITelemetry.ts";

/**
 * How one request ended, for {@link endRequestSpan}.
 */
export interface IRequestOutcome {
  /** The telemetry of the service. */
  readonly telemetry: ITelemetry;
  /** The span started for the request. */
  readonly requestSpan: IRequestSpan;
  /** The status of the response, also of errors. */
  readonly status: number;
  /** The `operationId` of the route, when one matched. */
  readonly operationId: string | undefined;
  /** The path template of the route (`/users/{id}`), when a documented one matched. */
  readonly route: string | undefined;
}
