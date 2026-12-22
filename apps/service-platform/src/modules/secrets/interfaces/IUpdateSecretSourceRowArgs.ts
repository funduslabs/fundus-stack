import type { ISecretSourceChanges } from "./ISecretSourceChanges.ts";
import type { ISecretSourceId } from "./ISecretSourceId.ts";

/** Input of `updateSecretSourceRow`. */
export interface IUpdateSecretSourceRowArgs extends ISecretSourceId {
  /** The columns to change. */
  readonly changes: ISecretSourceChanges;
}
