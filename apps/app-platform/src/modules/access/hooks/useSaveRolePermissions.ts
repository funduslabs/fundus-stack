import type { UseMutationResult } from "@tanstack/react-query";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import { updateRole } from "../services/updateRole.ts";
import type { IRolePermissionsChange } from "../interfaces/IRolePermissionsChange.ts";
import { useAccessText } from "./useAccessText.ts";

/**
 * Saves the permissions of a role as a whole set, with `If-Match`.
 *
 * @param name The role's name, for the toast.
 * @returns The mutation.
 */
export function useSaveRolePermissions(name: string): UseMutationResult<void, Error, IRolePermissionsChange> {
  const t = useAccessText();
  return useOrganizationWrite({
    changes: CHANGES.roles,
    write: (fetch, input: IRolePermissionsChange) => updateRole(fetch, input),
    success: () => t("rolesPermissionsSaved", { name }),
  });
}
