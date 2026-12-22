import type { ISecretAddress } from "./ISecretAddress.ts";

/** A secret or a folder in a `SecretPicker`. */
export interface ISecretPickerEntry extends ISecretAddress {
  /** Whether the entry is a secret, which the user can choose, or a folder, which the user can open. */
  readonly kind: "secret" | "folder";
  /** The display name of the secret source that backs the folder; the internal store when omitted. */
  readonly sourceLabel?: string;
  /**
   * Whether a reference can name the entry; `false` for a name of a secret source that is no valid
   * environment variable name, and for a folder of a source that no reference can name. Such an
   * entry is shown, marked "Not bindable", and can be neither chosen nor opened.
   */
  readonly isBindable?: boolean;
}
