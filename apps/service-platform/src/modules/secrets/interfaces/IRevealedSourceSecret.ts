import type { ISecretFolder } from "./ISecretFolder.ts";

/** A folder with the value of one secret of its source, for the one answer that carries it. */
export interface IRevealedSourceSecret {
  /** The folder. */
  readonly folder: ISecretFolder;
  /** The value. */
  readonly value: string;
}
