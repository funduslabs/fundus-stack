import type { UseMutationResult } from "@tanstack/react-query";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import { updateRole } from "../services/organizationWrites.ts";
import type { IRolePermissionsChange } from "../interfaces/IRolePermissionsChange.ts";

/**
 * Saves the permissions of a role as a whole set, with `If-Match`.
 *
 * @param name The role's name, for the toast.
 * @returns The mutation.
 */
export function useSaveRolePermissions(name: string): UseMutationResult<void, Error, IRolePermissionsChange> {
  const { i18n } = useHost();
  return useOrganizationWrite({
    changes: CHANGES.roles,
    write: (fetch, input: IRolePermissionsChange) => updateRole(fetch, input),
    success: () => i18n.t("orgAccess.roles.permissionsSaved", { name }),
  });
}
