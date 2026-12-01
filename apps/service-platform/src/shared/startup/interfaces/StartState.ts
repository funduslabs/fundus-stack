import type { StartStep } from "./StartStep.ts";

/**
 * The steps of the start that `/health/ready` waits for.
 */
export interface StartState {
  /** Migrations applied and the application role checked. */
  readonly database: StartStep;
  /** Base SpiceDB schema written. */
  readonly spiceDbSchema: StartStep;
}
