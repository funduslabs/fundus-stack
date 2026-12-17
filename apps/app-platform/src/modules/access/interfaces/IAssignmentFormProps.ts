import type { IAssignmentEditorProps } from "./IAssignmentEditorProps.ts";

/** Props of `AssignmentForm`. */
export type IAssignmentFormProps = Pick<IAssignmentEditorProps, "options" | "isBusy" | "labels" | "onAdd">;
