import type { ISecretAddress } from "./ISecretAddress.ts";

/** A secret or a folder in a `SecretPicker`. */
export interface ISecretPickerEntry extends ISecretAddress {
  /** Whether the entry is a secret, which the user can choose, or a folder, which the user can open. */
  readonly kind: "secret" | "folder";
  /** The display name of the secret source that backs the folder; the internal store when omitted. */
  readonly sourceLabel?: string;
  /**
   * Whether the secret can be bound; `false` for a name of a secret source that is no valid
   * environment variable name. Such a secret is shown, marked "Not bindable", and cannot be chosen.
   */
  readonly isBindable?: boolean;
}
