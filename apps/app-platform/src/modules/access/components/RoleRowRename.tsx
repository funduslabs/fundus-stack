import type { JSX } from "react";
import { useCloseOnReadError } from "../../../hooks/useCloseOnReadError.ts";
import { useRoleResource } from "../hooks/useRoleResource.ts";
import type { IRoleRowDialogProps } from "../interfaces/IRoleRowDialogProps.ts";
import { RoleFormDialog } from "./RoleFormDialog.tsx";

/**
 * Renames the role of a row, once its current version is read: the list has no `ETag`.
 *
 * @param props The role and whether the dialog is asked for.
 * @returns The dialog.
 */
export function RoleRowRename({ role, open, onOpenChange }: IRoleRowDialogProps): JSX.Element {
  const read = useRoleResource(role.id);
  useCloseOnReadError(read.error, { open, onOpenChange });
  const { name = role.name, description = "" } = read.data?.resource.attributes ?? {};
  return (
    <RoleFormDialog
      mode="edit"
      role={{ id: role.id, name, description }}
      etag={read.data?.etag}
      open={open && read.isSuccess && read.isFetchedAfterMount}
      onOpenChange={onOpenChange}
    />
  );
}
