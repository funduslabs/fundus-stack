import type { ApplicationFilter, SortedListInput } from "@fundusstack/platform-sdk";

/** What the table of applications asks the platform for. */
export interface IApplicationList {
  /** The input of `useApplications`. */
  readonly input: SortedListInput<ApplicationFilter>;
  /** Whether a status or a search narrows the list. */
  readonly isFiltered: boolean;
}
