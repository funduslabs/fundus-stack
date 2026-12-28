import { Fieldset, TileGrid } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IPermissionChecklistProps } from "../interfaces/IPermissionChecklistProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import { matchesPermission } from "../services/matchesPermission.ts";
import { PermissionChecklistItem } from "./PermissionChecklistItem.tsx";
import { groupPermissions } from "../../../services/groupPermissions.ts";
import { useNamespaceName } from "../../../hooks/useNamespaceName.ts";

/**
 * The permissions of the organisation as tiles with checkboxes, one group per
 * namespace (the platform's first, then each product's), each with the
 * label and description of its manifest and its id.
 *
 * @param props The permissions, the search, the choice, what is locked and whether every checkbox is.
 * @returns The checklist.
 */
export function PermissionChecklist({
  permissions,
  search = "",
  selected,
  onSelectedChange,
  locked,
  disabled = false,
}: IPermissionChecklistProps): JSX.Element {
  const t = useAccessText();
  const namespaceName = useNamespaceName();
  const text = search.trim();
  const found = permissions.filter((permission) => matchesPermission(permission, text));
  if (found.length === 0 && text !== "") {
    return <p className="py-6 text-center text-fg-muted">{t("permissionsSearchEmpty", { search: text })}</p>;
  }
  return (
    <div className="flex flex-col gap-6">
      {groupPermissions(found).map(({ namespace, permissions: inNamespace }) => (
        <Fieldset key={namespace} legend={namespaceName(namespace)}>
          <TileGrid>
            {inNamespace.map((permission) => (
              <PermissionChecklistItem
                key={permission.id}
                permission={permission}
                search={text}
                selected={selected}
                onSelectedChange={onSelectedChange}
                isLocked={locked?.has(permission.id) === true}
                disabled={disabled}
              />
            ))}
          </TileGrid>
        </Fieldset>
      ))}
    </div>
  );
}
