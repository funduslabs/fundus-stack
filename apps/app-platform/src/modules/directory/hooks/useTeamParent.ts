import { usePrincipalNames } from "../../../hooks/usePrincipalNames.ts";
import type { IOrganizationResource } from "../../../interfaces/IOrganizationResource.ts";
import type { ITeamAttributes } from "../interfaces/ITeamAttributes.ts";
import type { ITeamParent } from "../interfaces/ITeamParent.ts";

/**
 * The team a team belongs to, by its `parent` relationship, with its name.
 *
 * @param team The team as read, or `undefined` while it is read.
 * @returns Its parent, or `undefined` for a top-level team.
 */
export function useTeamParent(
  team: IOrganizationResource<ITeamAttributes> | undefined,
): ITeamParent | undefined {
  const linkage = team?.relationships?.["parent"]?.data;
  const parentId = linkage !== null && linkage !== undefined && "id" in linkage ? linkage.id : undefined;
  const names = usePrincipalNames(parentId === undefined ? [] : [{ type: "teams", id: parentId }]);
  return parentId === undefined ? undefined : { id: parentId, name: names.get(parentId) ?? parentId };
}
