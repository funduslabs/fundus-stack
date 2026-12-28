import type { JSX } from "react";
import { useAssignees } from "../hooks/useAssignees.ts";
import { useCloseOnReadError } from "../../../hooks/useCloseOnReadError.ts";
import type { IRoleRowDialogProps } from "../interfaces/IRoleRowDialogProps.ts";
import { AssignToDialog } from "./AssignToDialog.tsx";

/**
 * Gives the role of a row to more principals, once it is read who holds it already.
 *
 * @param props The role and whether the dialog is asked for.
 * @returns The dialog.
 */
export function RoleRowAssign({ role, open, onOpenChange }: IRoleRowDialogProps): JSX.Element {
  const assignees = useAssignees("roles", role.id);
  useCloseOnReadError(assignees.error, { open, onOpenChange });
  return (
    <AssignToDialog
      kind="roles"
      target={role}
      assigned={assignees.data?.pages.flatMap((page) => page.items) ?? []}
      open={open && assignees.isSuccess && assignees.isFetchedAfterMount}
      onOpenChange={onOpenChange}
    />
  );
}
