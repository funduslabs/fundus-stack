import type { IAssignedItem } from "./IAssignedItem.ts";
import type { IAssignmentTableProps } from "./IAssignmentTableProps.ts";

/** Props of {@link AssignmentRow}. */
export interface IAssignmentRowProps<TItem extends IAssignedItem> extends Omit<
  IAssignmentTableProps<TItem>,
  "title" | "items"
> {
  /** What the row shows. */
  readonly item: TItem;
}
