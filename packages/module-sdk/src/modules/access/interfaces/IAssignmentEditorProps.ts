import type { ReactNode } from "react";
import type { IComboboxOption } from "../../components/interfaces/IComboboxOption.ts";
import type { IDataTableColumn } from "../../components/interfaces/IDataTableColumn.ts";
import type { IAssignedItem } from "./IAssignedItem.ts";

/** Props of {@link AssignmentEditor}. */
export interface IAssignmentEditorProps<TItem extends IAssignedItem> {
  /** The heading, also the caption of the table: `Roles`. */
  readonly title: string;
  /** The document outline level of the heading; 3 by default. */
  readonly headingLevel?: 2 | 3;
  /** Text below the heading. */
  readonly description?: ReactNode;
  /** Shown when nothing is given. */
  readonly empty: string;
  /** What is given. */
  readonly items: readonly TItem[];
  /** Columns after the name, e.g. the right and where it was given. */
  readonly columns?: readonly Pick<IDataTableColumn<TItem>, "id" | "header" | "cell">[];
  /** Shows the picker or the actions, and the remove buttons; the API decides either way. */
  readonly canManage: boolean;
  /** While a change is sent; the controls wait. */
  readonly isBusy: boolean;
  /** Takes an item back. */
  readonly onRemove: (item: TItem) => void;
  /** What can be added with the picker below the table: everything not given yet. */
  readonly options?: readonly IComboboxOption[];
  /** Accessible name of the picker: `Role to add`. */
  readonly pickerLabel?: string;
  /** The placeholder of the picker: `Select a role`. */
  readonly pickerPlaceholder?: string;
  /** Gives the option of a value; without it there is no picker. */
  readonly onAdd?: (value: string) => void;
  /** Buttons next to the heading, e.g. one that opens a dialog with a `PrincipalPicker`. */
  readonly actions?: ReactNode;
}
