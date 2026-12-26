import type { ISecretDraft } from "../../secretControls/interfaces/ISecretDraft.ts";

/** A secret to create. */
export interface INewSecret extends ISecretDraft {
  /** The path of the folder it is created in. */
  readonly path: string;
}
