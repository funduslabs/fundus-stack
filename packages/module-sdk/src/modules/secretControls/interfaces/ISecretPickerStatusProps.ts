/** Props of {@link SecretPickerStatus}. */
export interface ISecretPickerStatusProps {
  /** The entries are on their way. */
  readonly isLoading: boolean;
  /** No entry is shown. */
  readonly isEmpty: boolean;
  /** The user searches, so nothing found means no match rather than an empty folder. */
  readonly isSearching: boolean;
  /** The secret source of the open folder does not answer. */
  readonly isSourceUnavailable: boolean;
  /** The secret source of the open folder refuses the platform. */
  readonly isSourceRefused: boolean;
  /** Why the product could not load the entries. */
  readonly error: string | undefined;
}
