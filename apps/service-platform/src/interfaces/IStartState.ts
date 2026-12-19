import type { IStartStep } from "./IStartStep.ts";

/**
 * The steps of the start that `GET /api/platform/v1/health/ready` waits for.
 */
export interface IStartState {
  /** Migrations applied and the application role checked. */
  readonly database: IStartStep;
  /** Base SpiceDB schema written. */
  readonly spiceDbSchema: IStartStep;
}
