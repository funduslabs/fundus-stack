import type { ISecretChanges } from "./ISecretChanges.ts";
import type { ISecretEditor } from "./ISecretEditor.ts";
import type { ISecretId } from "./ISecretId.ts";

/** Input of `updateSecretRow`. */
export interface IUpdateSecretRowArgs extends ISecretId {
  /** The columns to change; a new value raises the version. */
  readonly changes: ISecretChanges;
  /** Who changes it. */
  readonly editor: ISecretEditor;
}
