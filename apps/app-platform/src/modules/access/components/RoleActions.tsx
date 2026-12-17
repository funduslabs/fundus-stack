import { Button } from "@fundusstack/ui";
import { Pencil } from "lucide-react";
import { type JSX, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { DeleteRoleButton } from "./DeleteRoleButton.tsx";
import type { IRoleActionsProps } from "../interfaces/IRoleActionsProps.ts";
import { RoleFormDialog } from "./RoleFormDialog.tsx";

/**
 * Renaming and deleting a custom role.
 *
 * @param props The role as read and its `ETag`.
 * @returns The buttons and the rename dialog.
 */
export function RoleActions({ role, etag }: IRoleActionsProps): JSX.Element {
  const { i18n } = useHost();
  const [isEditing, setIsEditing] = useState(false);
  function handleEdit(): void {
    setIsEditing(true);
  }
  return (
    <>
      <Button onClick={handleEdit}>
        <Pencil /> {i18n.t("orgAccess.roles.edit")}
      </Button>
      <DeleteRoleButton version={{ id: role.id, etag }} name={role.name} />
      <RoleFormDialog mode="edit" role={role} etag={etag} open={isEditing} onOpenChange={setIsEditing} />
    </>
  );
}
