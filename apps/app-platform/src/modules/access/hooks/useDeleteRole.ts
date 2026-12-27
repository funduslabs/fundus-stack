import type { UseMutationResult } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import { deleteRole } from "../services/deleteRole.ts";
import type { IRoleVersion } from "../interfaces/IRoleVersion.ts";
import { useAccessText } from "./useAccessText.ts";

/**
 * Deletes a custom role with `If-Match` and goes back to the roles.
 *
 * @param name The role's name, for the toast.
 * @returns The mutation, which takes the role as read.
 */
export function useDeleteRole(name: string): UseMutationResult<void, Error, IRoleVersion> {
  const t = useAccessText();
  const navigate = useNavigate();
  return useOrganizationWrite({
    changes: CHANGES.roles,
    write: deleteRole,
    success: () => t("rolesDeleted", { name }),
    done: () => void navigate({ to: "/organization/roles", ignoreBlocker: true }),
  });
}
