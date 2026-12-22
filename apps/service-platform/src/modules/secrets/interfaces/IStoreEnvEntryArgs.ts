import type { IEnvEntry } from "./IEnvEntry.ts";
import type { ISealingKeys } from "./ISealingKeys.ts";
import type { ISecret } from "./ISecret.ts";
import type { ISecretFolder } from "./ISecretFolder.ts";

/** Input of `storeEnvEntry`. */
export interface IStoreEnvEntryArgs {
  /** The folder. */
  readonly folder: ISecretFolder;
  /** The keys of the tenant. */
  readonly keys: ISealingKeys;
  /** The entry. */
  readonly entry: IEnvEntry;
  /** The secret of this name the folder already has. */
  readonly existing: ISecret | undefined;
}
