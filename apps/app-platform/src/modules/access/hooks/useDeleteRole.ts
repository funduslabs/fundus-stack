import type { UseMutationResult } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import { deleteRole } from "../services/organizationWrites.ts";
import type { IRoleVersion } from "../interfaces/IRoleVersion.ts";

/**
 * Deletes a custom role with `If-Match` and goes back to the roles.
 *
 * @param name The role's name, for the toast.
 * @returns The mutation, which takes the role as read.
 */
export function useDeleteRole(name: string): UseMutationResult<void, Error, IRoleVersion> {
  const { i18n } = useHost();
  const navigate = useNavigate();
  return useOrganizationWrite({
    changes: CHANGES.roles,
    write: deleteRole,
    success: () => i18n.t("orgAccess.roles.deleted", { name }),
    done: () => void navigate({ to: "/organization/roles" }),
  });
}
