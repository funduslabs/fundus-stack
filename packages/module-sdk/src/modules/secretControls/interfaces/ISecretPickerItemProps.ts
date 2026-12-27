import type { ISecretPickerEntry } from "./ISecretPickerEntry.ts";

/** Props of {@link SecretPickerItem}. */
export interface ISecretPickerItemProps {
  /** The secret or folder the item shows. */
  readonly entry: ISecretPickerEntry;
  /** Identifies the group of the item, so the same secret can be in two groups. */
  readonly group: string;
  /** Shows the folder of the entry before its name, for results and recent secrets. */
  readonly isPathShown: boolean;
  /** Marks the item as the chosen secret. */
  readonly isSelected: boolean;
  /** Called with the entry when the user chooses it. */
  readonly onSelect: (entry: ISecretPickerEntry) => void;
}
