import type { IPermission } from "@fundusstack/platform-sdk";
import type { JSX } from "react";
import { AssignmentEditor } from "./AssignmentEditor.tsx";
import type { IAssignedItem } from "../interfaces/IAssignedItem.ts";
import type { IServiceAccountEditorProps } from "../interfaces/IServiceAccountEditorProps.ts";
import { useAssignmentEditorLabels } from "../hooks/useAssignmentEditorLabels.ts";

/**
 * The permissions given to a service account directly, with a picker of the others.
 *
 * @param props The permissions, what the account holds, and the change.
 * @returns The editor.
 */
export function ServiceAccountPermissionEditor({
  items: permissions,
  assigned,
  canManage,
  isBusy,
  onChange,
}: IServiceAccountEditorProps<IPermission>): JSX.Element {
  const labels = useAssignmentEditorLabels("permission");
  const permissionsById = new Map(permissions.map((permission) => [permission.id, permission]));
  const items = assigned.map(({ id }): IAssignedItem => {
    const permission = permissionsById.get(id);
    const description = permission?.description;
    return { id, label: permission?.name ?? id, ...(description === undefined ? {} : { description }) };
  });
  const options = permissions
    .filter((permission) => !items.some((item) => item.id === permission.id))
    .map((permission) => ({
      value: permission.id,
      label: permission.name ?? permission.id,
      keywords: [permission.id],
      description: permission.id,
    }));
  function handleAdd(id: string): void {
    onChange({ kind: "permissions", action: "add", id, label: permissionsById.get(id)?.name ?? id });
  }
  function handleRemove(item: IAssignedItem): void {
    onChange({ kind: "permissions", action: "remove", id: item.id, label: item.label });
  }
  return (
    <AssignmentEditor
      items={items}
      options={options}
      canManage={canManage}
      isBusy={isBusy}
      labels={labels}
      onAdd={handleAdd}
      onRemove={handleRemove}
    />
  );
}
