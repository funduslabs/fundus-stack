import type { IRole } from "@fundusstack/platform-sdk";
import type { JSX } from "react";
import { AssignmentEditor } from "./AssignmentEditor.tsx";
import type { IAssignedItem } from "../interfaces/IAssignedItem.ts";
import type { IServiceAccountEditorProps } from "../interfaces/IServiceAccountEditorProps.ts";
import { useAssignmentEditorLabels } from "../hooks/useAssignmentEditorLabels.ts";

/**
 * The roles given to a service account directly, with a picker of the
 * others; `member` is held by every active user and is for users only.
 *
 * @param props The roles, what the account holds, and the change.
 * @returns The editor.
 */
export function ServiceAccountRoleEditor({
  items: roles,
  assigned,
  canManage,
  isBusy,
  onChange,
}: IServiceAccountEditorProps<IRole>): JSX.Element {
  const labels = useAssignmentEditorLabels("role");
  const roleNames = new Map(roles.map((role) => [role.id, role.name ?? role.id]));
  const items = assigned.map(({ id }) => ({ id, label: roleNames.get(id) ?? id }));
  const options = roles
    .filter((role) => role.builtIn !== "member" && !items.some((item) => item.id === role.id))
    .map((role) => ({ value: role.id, label: role.name ?? role.id }));
  function handleAdd(id: string): void {
    onChange({ kind: "roles", action: "add", id, label: roleNames.get(id) ?? id });
  }
  function handleRemove(item: IAssignedItem): void {
    onChange({ kind: "roles", action: "remove", id: item.id, label: item.label });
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
