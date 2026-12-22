import type { ISecretPickerEntries } from "./ISecretPickerEntries.ts";

/** The open folder of a picker, with what the user may do in it. */
export interface IOpenSecretFolder extends ISecretPickerEntries {
  /** Whether the user may create secrets in it. */
  readonly canWrite: boolean;
  /** Whether a secret source backs it. */
  readonly isInSource: boolean;
}
