import type { IAssignmentEditorProps } from "./IAssignmentEditorProps.ts";

/** Props of `AssignmentTable`. */
export type IAssignmentTableProps = Pick<
  IAssignmentEditorProps,
  "items" | "canManage" | "isBusy" | "labels" | "onRemove"
>;
