import type { UseQueryResult } from "@tanstack/react-query";
import { useOrganizationResource } from "../../../hooks/useOrganizationResource.ts";
import type { IEditableResource } from "../../../interfaces/IEditableResource.ts";
import type { ITeamAttributes } from "../interfaces/ITeamAttributes.ts";

/**
 * One team with its `ETag` (`GET /teams/{id}`), which renaming and deleting send as `If-Match`.
 *
 * @param teamId The id from the address.
 * @returns The query of the team.
 */
export function useTeamResource(teamId: string): UseQueryResult<IEditableResource<ITeamAttributes>> {
  return useOrganizationResource<ITeamAttributes>(`/teams/${encodeURIComponent(teamId)}`);
}
