import type { ISecretAddress } from "./ISecretAddress.ts";
import type { ISecretPickerEntry } from "./ISecretPickerEntry.ts";

/** Props of {@link SecretPicker}. */
export interface ISecretPickerProps {
  /** The path of the open folder, e.g. `/payments/db`; `/` for the root. */
  readonly path: string;
  /** Called with the path of the folder to open: one the user chose, or the parent on "up". */
  readonly onPathChange: (path: string) => void;
  /** The text in the search field. */
  readonly search: string;
  /** Called with the new text of the search field. */
  readonly onSearchChange: (search: string) => void;
  /**
   * The entries of the open folder or, while the user searches, the secrets that match the search
   * anywhere. The product searches; the picker shows the entries as they are, in this order.
   */
  readonly entries: readonly ISecretPickerEntry[];
  /** Secrets the user chose recently, shown at the top while the search is empty. */
  readonly recent?: readonly ISecretPickerEntry[];
  /** The secret chosen at the moment, marked with a check. */
  readonly value?: ISecretAddress | null;
  /** Called with the secret the user chose. */
  readonly onSelect: (secret: ISecretPickerEntry) => void;
  /** Offers "Create new secret here", e.g. when the user may write to the open folder. */
  readonly canCreate?: boolean;
  /** Called with the path of the open folder when the user chooses "Create new secret here". */
  readonly onCreate?: (path: string) => void;
  /** The entries are on their way; shows a spinner instead of "No secrets". */
  readonly isLoading?: boolean;
  /** The secret source of the open folder does not answer; says so instead of "No secrets". */
  readonly isSourceUnavailable?: boolean;
  /** The secret source of the open folder refuses the platform; says so instead of "No secrets". */
  readonly isSourceRefused?: boolean;
  /** Why the product could not load the entries; shown instead of "No secrets". */
  readonly error?: string;
  /** "Search secrets…" in the page's language by default. */
  readonly placeholder?: string;
  /** Accessible name of the list; "Secrets" in the page's language by default. */
  readonly "aria-label"?: string;
  /** Classes of the outer element. */
  readonly className?: string;
}
