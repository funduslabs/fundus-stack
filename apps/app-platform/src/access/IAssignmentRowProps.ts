import type { IAssignedItem } from "./IAssignedItem.ts";
import type { IAssignmentTableProps } from "./IAssignmentTableProps.ts";

/** Props of `AssignmentRow`. */
export interface IAssignmentRowProps extends Omit<IAssignmentTableProps, "items"> {
  /** The role or permission. */
  readonly item: IAssignedItem;
}
