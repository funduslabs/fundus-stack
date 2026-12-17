import type { UseMutationResult } from "@tanstack/react-query";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import type { IPrincipalReference } from "../../../interfaces/IPrincipalReference.ts";
import { removeTeamMembers } from "../../../organization/api/organizationWrites.ts";
import type { ITeamMembersChange } from "../interfaces/ITeamMembersChange.ts";

/**
 * Removes users and service accounts from a team.
 *
 * @param nameOf The name of a member, for the toast.
 * @returns The mutation.
 */
export function useRemoveTeamMember(
  nameOf: (member: IPrincipalReference) => string,
): UseMutationResult<void, Error, ITeamMembersChange> {
  const { i18n } = useHost();
  return useOrganizationWrite({
    changes: CHANGES.members,
    write: removeTeamMembers,
    success: ({ members: removed }) =>
      i18n.t("orgAccess.members.removed", { name: removed[0] === undefined ? "" : nameOf(removed[0]) }),
  });
}
