import type { KeyboardEvent } from "react";
import type { ISecretPickerEntry } from "./ISecretPickerEntry.ts";

/** The handlers with which a `SecretPicker` moves through folders and chooses secrets. */
export interface ISecretPickerNavigation {
  /** Chooses a secret, or opens a folder and clears the search. */
  readonly handleEntrySelect: (entry: ISecretPickerEntry) => void;
  /** Goes up a level on Backspace in the empty search. */
  readonly handleKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}
