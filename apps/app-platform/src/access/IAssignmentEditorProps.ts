import type { IComboboxOption } from "@fundusstack/ui";
import type { IAssignedItem } from "./IAssignedItem.ts";
import type { IAssignmentEditorLabels } from "./IAssignmentEditorLabels.ts";

/** Props of `AssignmentEditor`. */
export interface IAssignmentEditorProps {
  /** What the principal holds directly. */
  readonly items: readonly IAssignedItem[];
  /** What can be added: everything not assigned yet. */
  readonly options: readonly IComboboxOption[];
  /** Shows the picker and the remove buttons; the API decides either way. */
  readonly canManage: boolean;
  /** While a change is sent; the controls wait. */
  readonly isBusy: boolean;
  /** The texts. */
  readonly labels: IAssignmentEditorLabels;
  /** Gives the role or permission of an id. */
  readonly onAdd: (id: string) => void;
  /** Takes an item back. */
  readonly onRemove: (item: IAssignedItem) => void;
}
