import type { ISecretAddress } from "../../secretControls/interfaces/ISecretAddress.ts";

/** What a `SecretField` holds while the user changes its secret, and its handlers. */
export interface ISecretFieldState {
  /** Whether the popover is open. */
  readonly isOpen: boolean;
  /** Whether the popover shows the form for a new secret instead of the picker. */
  readonly isCreating: boolean;
  /** The path of the open folder. */
  readonly path: string;
  /** The secret chosen at the moment; `null` without a valid reference. */
  readonly address: ISecretAddress | null;
  /** Opens or closes the popover; it opens with the picker at the folder of the chosen secret. */
  readonly handleOpenChange: (isOpen: boolean) => void;
  /** Opens a folder. */
  readonly handlePathChange: (path: string) => void;
  /** Shows the form for a new secret. */
  readonly handleCreate: () => void;
  /** Goes back to the picker. */
  readonly handleCancel: () => void;
  /** Reports a chosen or created secret, remembers it as recently used and closes the popover. */
  readonly handleSelect: (secret: ISecretAddress) => void;
  /** Reports that the secret was removed. */
  readonly handleRemove: () => void;
}
