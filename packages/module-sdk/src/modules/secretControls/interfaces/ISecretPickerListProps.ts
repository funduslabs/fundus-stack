import type { ISecretPickerEntry } from "./ISecretPickerEntry.ts";
import type { ISecretPickerProps } from "./ISecretPickerProps.ts";

/** Props of {@link SecretPickerList}. */
export interface ISecretPickerListProps extends ISecretPickerProps {
  /** The user searches: the entries are results and the folder actions are hidden. */
  readonly isSearching: boolean;
  /** Called with the entry the user chooses. */
  readonly onEntrySelect: (entry: ISecretPickerEntry) => void;
}
