import type { ISecretEntry } from "./ISecretEntry.ts";

/** One page of the entries below a path of a secret source. */
export interface ISecretEntryPage {
  /** The entries of the page. */
  readonly entries: readonly ISecretEntry[];
  /** The cursor of the next page, for `IListSecretEntriesArgs.after`; absent on the last page. */
  readonly next?: string;
}
