import type { ISecretDraft } from "@fundusstack/module-sdk/components";

/** A secret to create. */
export interface INewSecret extends ISecretDraft {
  /** The id of the folder it is created in. */
  readonly folderId: string;
}
