import type { IApplicationStatus } from "./IApplicationStatus.ts";

/** Props of `ApplicationsToolbar`. */
export interface IApplicationsToolbarProps {
  /** What the user typed into the search. */
  readonly search: string;
  /** Changes the search. */
  readonly onSearchChange: (search: string) => void;
  /** The statuses the list is filtered by; none for all. */
  readonly statuses: readonly IApplicationStatus[];
  /** Changes the statuses. */
  readonly onStatusesChange: (statuses: readonly IApplicationStatus[]) => void;
}
