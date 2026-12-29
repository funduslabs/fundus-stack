import { Button } from "@fundusstack/module-sdk/components";
import { Pencil } from "lucide-react";
import { type JSX, useState } from "react";
import { DeleteRoleButton } from "./DeleteRoleButton.tsx";
import type { IRoleActionsProps } from "../interfaces/IRoleActionsProps.ts";
import { RoleFormDialog } from "./RoleFormDialog.tsx";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * Renaming and deleting a custom role.
 *
 * @param props The role as read and its `ETag`.
 * @returns The buttons and the rename dialog.
 */
export function RoleActions({ role, etag }: IRoleActionsProps): JSX.Element {
  const t = useAccessText();
  const [isEditing, setIsEditing] = useState(false);
  function handleEdit(): void {
    setIsEditing(true);
  }
  return (
    <>
      <Button onClick={handleEdit}>
        <Pencil /> {t.fixed("rolesEdit")}
      </Button>
      <DeleteRoleButton version={{ id: role.id, etag }} name={role.name} />
      <RoleFormDialog mode="edit" role={role} etag={etag} open={isEditing} onOpenChange={setIsEditing} />
    </>
  );
}
