import type { IAssignedItem } from "./IAssignedItem.ts";
import type { IAssignmentEditorProps } from "./IAssignmentEditorProps.ts";

/** Props of {@link AssignmentTable}. */
export interface IAssignmentTableProps<TItem extends IAssignedItem> extends Pick<
  IAssignmentEditorProps<TItem>,
  "title" | "items" | "canManage" | "isBusy" | "onRemove"
> {
  /** Columns after the name. */
  readonly columns: NonNullable<IAssignmentEditorProps<TItem>["columns"]>;
}
