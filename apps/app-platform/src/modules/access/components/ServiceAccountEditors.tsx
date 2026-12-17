import type { JSX } from "react";
import type { IServiceAccountAccessChange } from "../interfaces/IServiceAccountAccessChange.ts";
import type { IServiceAccountEditorsProps } from "../interfaces/IServiceAccountEditorsProps.ts";
import { ServiceAccountPermissionEditor } from "./ServiceAccountPermissionEditor.tsx";
import { ServiceAccountRoleEditor } from "./ServiceAccountRoleEditor.tsx";
import { useServiceAccountAccessChange } from "../hooks/useServiceAccountAccessChange.ts";

/**
 * The editors of a service account's roles and permissions side by side;
 * while one change is sent, both wait.
 *
 * @param props The account, the catalogue, what it holds and whether the user may change it.
 * @returns The editors.
 */
export function ServiceAccountEditors({
  serviceAccountId,
  roles,
  permissions,
  assignedRoles,
  assignedPermissions,
  canManage,
}: IServiceAccountEditorsProps): JSX.Element {
  const change = useServiceAccountAccessChange(serviceAccountId);
  function handleChange(input: IServiceAccountAccessChange): void {
    change.mutate(input);
  }
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <ServiceAccountRoleEditor
        items={roles}
        assigned={assignedRoles}
        canManage={canManage}
        isBusy={change.isPending}
        onChange={handleChange}
      />
      <ServiceAccountPermissionEditor
        items={permissions}
        assigned={assignedPermissions}
        canManage={canManage}
        isBusy={change.isPending}
        onChange={handleChange}
      />
    </div>
  );
}
