import type { UseMutationResult } from "@tanstack/react-query";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import type { IPrincipalReference } from "../../../interfaces/IPrincipalReference.ts";
import { removeTeamMembers } from "../services/removeTeamMembers.ts";
import type { ITeamMembersChange } from "../interfaces/ITeamMembersChange.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Removes users and service accounts from a team.
 *
 * @param nameOf The name of a member, for the toast.
 * @returns The mutation.
 */
export function useRemoveTeamMember(
  nameOf: (member: IPrincipalReference) => string,
): UseMutationResult<void, Error, ITeamMembersChange> {
  const t = useDirectoryText();
  return useOrganizationWrite({
    changes: CHANGES.members,
    write: removeTeamMembers,
    success: ({ members: removed }) =>
      t("membersRemoved", { name: removed[0] === undefined ? "" : nameOf(removed[0]) }),
  });
}
