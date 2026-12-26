import type { ISecretAddress } from "./ISecretAddress.ts";
import type { ISecretPickerEntry } from "./ISecretPickerEntry.ts";

/** Props of {@link SecretPickerGroup}. */
export interface ISecretPickerGroupProps {
  /** Identifies the group, so the same secret can be in two groups. */
  readonly group: string;
  /** The heading of the group. */
  readonly heading: string;
  /** The secrets and folders of the group. */
  readonly entries: readonly ISecretPickerEntry[];
  /** Shows the folder of every entry before its name. */
  readonly isPathShown: boolean;
  /** The secret chosen at the moment. */
  readonly value: ISecretAddress | null;
  /** Called with the entry the user chooses. */
  readonly onSelect: (entry: ISecretPickerEntry) => void;
}
