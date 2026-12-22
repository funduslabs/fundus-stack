import type { ISecretDraft } from "@fundusstack/ui";

/** A secret to create. */
export interface INewSecret extends ISecretDraft {
  /** The id of the folder it is created in. */
  readonly folderId: string;
}
