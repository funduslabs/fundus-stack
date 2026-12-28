import type { JSX } from "react";
import { useCloseOnReadError } from "../../../hooks/useCloseOnReadError.ts";
import { useRoleResource } from "../hooks/useRoleResource.ts";
import type { IRoleRowDialogProps } from "../interfaces/IRoleRowDialogProps.ts";
import { DeleteRoleDialog } from "./DeleteRoleDialog.tsx";

/**
 * Deletes the role of a row after asking, once its current version is read: the list has no `ETag`.
 *
 * @param props The role and whether the dialog is asked for.
 * @returns The dialog.
 */
export function RoleRowDelete({ role, open, onOpenChange }: IRoleRowDialogProps): JSX.Element {
  const read = useRoleResource(role.id);
  useCloseOnReadError(read.error, { open, onOpenChange });
  return (
    <DeleteRoleDialog
      version={{ id: role.id, etag: read.data?.etag }}
      name={role.name}
      open={open && read.isSuccess && read.isFetchedAfterMount}
      onOpenChange={onOpenChange}
    />
  );
}
