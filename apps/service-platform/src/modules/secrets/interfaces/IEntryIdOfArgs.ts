import type { ISecretFolder } from "./ISecretFolder.ts";

/** Input of `entryIdOf`. */
export interface IEntryIdOfArgs {
  /** The folder a source backs, or the source itself. */
  readonly origin: Pick<ISecretFolder, "id" | "createdAt">;
  /** The path below it. */
  readonly entryPath: string;
  /** The name of the entry. */
  readonly name: string;
  /** What the entry is. */
  readonly kind: "secret" | "folder";
}
