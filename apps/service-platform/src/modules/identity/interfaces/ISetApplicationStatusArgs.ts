import type { IApplicationStatus } from "./IApplicationStatus.ts";

/**
 * A change of an application's status.
 */
export interface ISetApplicationStatusArgs {
  /** Id of the application. */
  readonly applicationId: string;
  /** The new status. */
  readonly status: IApplicationStatus;
}
