import { Fieldset } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IPermissionChecklistProps } from "../interfaces/IPermissionChecklistProps.ts";
import { PermissionChecklistItem } from "./PermissionChecklistItem.tsx";
import { groupPermissions } from "../services/groupPermissions.ts";
import { useNamespaceName } from "../hooks/useNamespaceName.ts";

/**
 * The permissions of the organisation as checkboxes, one group per
 * namespace (the platform's first, then each product's), each with the
 * label and description of its manifest and its id.
 *
 * @param props The permissions, the choice, what is locked and whether every checkbox is.
 * @returns The checklist.
 */
export function PermissionChecklist({
  permissions,
  selected,
  onSelectedChange,
  locked,
  disabled = false,
}: IPermissionChecklistProps): JSX.Element {
  const namespaceName = useNamespaceName();
  return (
    <div className="flex flex-col gap-6">
      {groupPermissions(permissions).map(({ namespace, permissions: inNamespace }) => (
        <Fieldset key={namespace} legend={namespaceName(namespace)}>
          {inNamespace.map((permission) => (
            <PermissionChecklistItem
              key={permission.id}
              permission={permission}
              selected={selected}
              onSelectedChange={onSelectedChange}
              isLocked={locked?.has(permission.id) === true}
              disabled={disabled}
            />
          ))}
        </Fieldset>
      ))}
    </div>
  );
}
