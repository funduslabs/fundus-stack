import type { ApplicationStatus } from "./ApplicationStatus.ts";

/**
 * A change of an application's status.
 */
export interface ApplicationChangesInput {
  /** Id of the application. */
  readonly applicationId: string;
  /** The new status. */
  readonly status: ApplicationStatus;
}
