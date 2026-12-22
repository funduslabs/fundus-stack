import type { ISecretFolder } from "./ISecretFolder.ts";

/** Input of `entryIdOf`. */
export interface IEntryIdOfArgs {
  /** The folder the source backs. */
  readonly folder: Pick<ISecretFolder, "id" | "createdAt">;
  /** The path below the folder. */
  readonly entryPath: string;
  /** The name of the entry. */
  readonly name: string;
  /** What the entry is. */
  readonly kind: "secret" | "folder";
}
