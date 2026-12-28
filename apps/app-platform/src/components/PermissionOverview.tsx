import type { JSX } from "react";
import { useNamespaceName } from "../hooks/useNamespaceName.ts";
import type { IPermissionOverviewProps } from "../interfaces/IPermissionOverviewProps.ts";
import { groupPermissions } from "../services/groupPermissions.ts";

/**
 * Permissions to read, one group per namespace (the platform's first, then
 * each product's), each with its name and description.
 *
 * @param props The permissions.
 * @returns The groups.
 */
export function PermissionOverview({ permissions }: IPermissionOverviewProps): JSX.Element {
  const namespaceName = useNamespaceName();
  return (
    <div className="flex flex-col gap-5">
      {groupPermissions(permissions).map((group) => (
        <section key={group.namespace} className="flex flex-col gap-2">
          <h3 className="flex justify-between gap-4 text-sm font-medium text-fg-muted">
            {namespaceName(group.namespace)}
            <span className="tabular-nums">{group.permissions.length}</span>
          </h3>
          <ul className="flex flex-col gap-2.5">
            {group.permissions.map((permission) => (
              <li key={permission.id} className="flex flex-col gap-0.5">
                <span className="text-base leading-tight font-medium">
                  {permission.name ?? permission.id}
                </span>
                {permission.description && (
                  <span className="text-sm leading-snug text-fg-muted">{permission.description}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
