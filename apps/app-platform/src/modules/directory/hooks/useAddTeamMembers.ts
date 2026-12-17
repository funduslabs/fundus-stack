import type { UseMutationResult } from "@tanstack/react-query";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import { addTeamMembers } from "../../../organization/api/organizationWrites.ts";
import type { ITeamMembersChange } from "../interfaces/ITeamMembersChange.ts";
import type { ITeamReference } from "../interfaces/ITeamReference.ts";

/**
 * Adds users and service accounts to a team.
 *
 * @param team The team, for the toast.
 * @param onDone Closes the dialog once they are added.
 * @returns The mutation.
 */
export function useAddTeamMembers(
  team: ITeamReference,
  onDone: () => void,
): UseMutationResult<void, Error, ITeamMembersChange> {
  const { i18n } = useHost();
  return useOrganizationWrite({
    changes: CHANGES.members,
    write: addTeamMembers,
    success: ({ members: added }) =>
      i18n.t("orgAccess.members.added", { count: added.length, name: team.name }),
    done: onDone,
  });
}
