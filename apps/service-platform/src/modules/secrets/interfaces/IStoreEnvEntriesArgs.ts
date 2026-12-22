import type { IEnvEntry } from "./IEnvEntry.ts";
import type { ISealingKeys } from "./ISealingKeys.ts";
import type { ISecretFolder } from "./ISecretFolder.ts";

/** Input of `storeEnvEntries`. */
export interface IStoreEnvEntriesArgs {
  /** The folder. */
  readonly folder: ISecretFolder;
  /** The keys of the tenant. */
  readonly keys: ISealingKeys;
  /** The entries of the file. */
  readonly entries: readonly IEnvEntry[];
  /** Whether secrets the folder already has get the new value. */
  readonly shouldReplace: boolean;
}
