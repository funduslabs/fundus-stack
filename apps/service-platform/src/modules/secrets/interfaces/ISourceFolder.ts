import type { ISecretFolder } from "./ISecretFolder.ts";
import type { ISecretSource } from "./ISecretSource.ts";

/** A folder that a source backs, with the source. */
export interface ISourceFolder {
  /** The folder. */
  readonly folder: ISecretFolder;
  /** The source. */
  readonly source: ISecretSource;
}
