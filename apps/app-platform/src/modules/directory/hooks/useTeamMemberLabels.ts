import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import type { IUser } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePrincipalNames } from "../../../hooks/usePrincipalNames.ts";
import { readUsersByIds } from "../../../services/readUsersByIds.ts";
import type { ITeamMemberLabel } from "../interfaces/ITeamMemberLabel.ts";

/**
 * The names of a team's members, the emails of its users and whether a directory maintains them or they are deactivated. A user who came from another team keeps the name read
 * there until the new list is read; one that is not known yet has an empty name until then.
 *
 * @param members The members.
 * @returns The function that labels a member.
 */
export function useTeamMemberLabels(
  members: readonly IPrincipalReference[],
): (member: IPrincipalReference) => ITeamMemberLabel {
  const { client, ...scope } = usePlatformClient();
  const names = usePrincipalNames(members.filter(({ type }) => type !== "users"));
  const ids = members
    .filter(({ type }) => type === "users")
    .map(({ id }) => id)
    .toSorted();
  const queryClient = useQueryClient();
  const queryKey = platformQueryKey(scope, "organization", "names", "members");
  const { data = [], isPlaceholderData } = useQuery({
    queryKey: [...queryKey, ids],
    queryFn: () => readUsersByIds(client, ids),
    enabled: ids.length > 0,
    placeholderData: () =>
      queryClient.getQueriesData<readonly IUser[]>({ queryKey }).flatMap(([, known]) => known ?? []),
  });
  const users = new Map(data.map((user) => [user.id, user]));
  return ({ type, id }) => {
    const { displayName, email, managedBy, status } = users.get(id) ?? {};
    const name = names.get(id) ?? displayName ?? email ?? (isPlaceholderData && type === "users" ? "" : id);
    const label = { name, isManaged: managedBy != null, isDeactivated: status === "deactivated" };
    return email === undefined || email === name ? label : { ...label, email };
  };
}
