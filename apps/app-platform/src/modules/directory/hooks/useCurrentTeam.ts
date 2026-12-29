import type { ITeamCurrent } from "../interfaces/ITeamCurrent.ts";
import type { ITeamReference } from "../interfaces/ITeamReference.ts";
import { useTeamParent } from "./useTeamParent.ts";
import { useTeamResource } from "./useTeamResource.ts";

/**
 * Reads the current version of a team of a list, which has neither an `ETag` nor the parent's name.
 *
 * @param listed The team as listed.
 * @returns The team as read, and whether it is current.
 */
export function useCurrentTeam(listed: ITeamReference): ITeamCurrent {
  const read = useTeamResource(listed.id);
  const parent = useTeamParent(read.data?.resource);
  const { name = listed.name, description = "", managedBy } = read.data?.resource.attributes ?? {};
  return {
    team: { id: listed.id, name, description, isManaged: managedBy != null },
    parent,
    etag: read.data?.etag,
    isCurrent: read.isSuccess && read.isFetchedAfterMount,
    error: read.error,
  };
}
