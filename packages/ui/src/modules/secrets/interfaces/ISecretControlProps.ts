import type { ReactNode } from "react";

/** Props of {@link SecretControl}. */
export interface ISecretControlProps {
  /** The chosen secret as a `SecretReference`, or a link around one; the control offers "Choose secret" without it. */
  readonly reference?: ReactNode;
  /** Whether the popover is open. */
  readonly open: boolean;
  /** Called when the user opens or closes the popover. */
  readonly onOpenChange: (isOpen: boolean) => void;
  /** Offers "Remove secret" while a secret is chosen, unless the control is required. */
  readonly onRemove?: () => void;
  /** Names what the popover shows, e.g. `picker` or `form`; when it changes, the first input of the popover gets the focus. */
  readonly view?: string;
  /** The content of the popover: a `SecretPicker` or a `SecretCreateForm`. */
  readonly children: ReactNode;
  /** A secret must be chosen; taken from the surrounding `Field` by default. */
  readonly required?: boolean;
  /** The secret cannot be changed; taken from the surrounding `Field` by default. */
  readonly disabled?: boolean;
  /** Id of the button that opens the popover; the control id of the surrounding `Field` by default. */
  readonly id?: string;
  /** Classes of the outer element. */
  readonly className?: string;
}
