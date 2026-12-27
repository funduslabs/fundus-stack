import type { ISecretPickerEntry } from "../../secretControls/interfaces/ISecretPickerEntry.ts";
import type { ISecretSourceProblem } from "./ISecretSourceProblem.ts";

/** What a picker lists: an open folder or the results of a search. */
export interface ISecretPickerEntries {
  /** The secrets and folders. */
  readonly entries: readonly ISecretPickerEntry[];
  /** The entries are on their way. */
  readonly isLoading: boolean;
  /** Why the secret source of the entries gives nothing; `undefined` when it answered. */
  readonly sourceProblem: ISecretSourceProblem | undefined;
  /** Why the entries could not be read. */
  readonly error: Error | null;
}
