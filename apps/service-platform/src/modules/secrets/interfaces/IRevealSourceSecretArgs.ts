import type { IFolderId } from "./IFolderId.ts";

/** Input of `revealSourceSecret`: a folder a source backs, and a secret in it. */
export interface IRevealSourceSecretArgs extends IFolderId {
  /** The path below the folder. */
  readonly entryPath: string;
  /** The name of the secret. */
  readonly name: string;
}
