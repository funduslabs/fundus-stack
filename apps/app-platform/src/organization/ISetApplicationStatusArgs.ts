import type { IApplicationStatus } from "./IApplicationStatus.ts";
import type { IVersionedApplication } from "./IVersionedApplication.ts";

/** The arguments of `setApplicationStatus`. */
export interface ISetApplicationStatusArgs extends IVersionedApplication {
  /** The status to set. */
  readonly status: IApplicationStatus;
}
