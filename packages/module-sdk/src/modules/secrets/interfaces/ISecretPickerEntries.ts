import type { ISecretPickerEntry } from "@fundusstack/ui";

/** What a picker lists: an open folder or the results of a search. */
export interface ISecretPickerEntries {
  /** The secrets and folders. */
  readonly entries: readonly ISecretPickerEntry[];
  /** The entries are on their way. */
  readonly isLoading: boolean;
  /** The secret source of the entries does not answer. */
  readonly isSourceUnavailable: boolean;
  /** Why the entries could not be read. */
  readonly error: Error | null;
}
