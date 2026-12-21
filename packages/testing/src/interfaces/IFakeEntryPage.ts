import type { IFakeSecretEntry } from "./IFakeSecretEntry.ts";

/** One page of the entries the fake secret source lists. */
export interface IFakeEntryPage {
  /** The entries of the page. */
  readonly entries: readonly IFakeSecretEntry[];
  /** The page size asked for. */
  readonly size: number;
  /** Whether entries follow the page. */
  readonly hasNext: boolean;
}
