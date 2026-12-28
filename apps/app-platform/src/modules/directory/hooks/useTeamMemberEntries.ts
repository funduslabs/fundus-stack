import { useTeamMembers } from "@fundusstack/platform-sdk/react";
import { PRINCIPAL_PAGES } from "../../../constants/PRINCIPAL_PAGES.ts";
import { usePrincipalNames } from "../../../hooks/usePrincipalNames.ts";
import { assigneeIconOf } from "../../../services/assigneeIconOf.ts";
import type { ITeamEntries } from "../interfaces/ITeamEntries.ts";
import type { ITeamEntriesArgs } from "../interfaces/ITeamEntriesArgs.ts";

/**
 * The direct members of a team by name. Of a team with very many it has the first; the page of the team lists all.
 *
 * @param args The team and how many members it has.
 * @returns The entries.
 */
export function useTeamMemberEntries({ teamId, count }: ITeamEntriesArgs): ITeamEntries {
  const query = useTeamMembers(teamId, { pageSize: 200 });
  const members = query.data?.pages.flatMap((page) => page.items) ?? [];
  const names = usePrincipalNames(members);
  const entries = members.map(({ id, type }) => ({
    id,
    to: `${PRINCIPAL_PAGES[type]}/${encodeURIComponent(id)}`,
    icon: assigneeIconOf(type),
    name: names.get(id) ?? id,
  }));
  return {
    entries: entries.toSorted((left, right) => left.name.localeCompare(right.name)),
    more: query.hasNextPage ? count - entries.length : 0,
    isLoading: query.isPending,
    error: query.error,
    onRetry: () => void query.refetch(),
  };
}
