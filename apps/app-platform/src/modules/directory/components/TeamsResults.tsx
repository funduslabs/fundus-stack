import { EmptyState, Spinner } from "@fundusstack/module-sdk/components";
import { Users } from "lucide-react";
import { type JSX, useDeferredValue } from "react";
import { MIN_SEARCH_LENGTH } from "../../../constants/MIN_SEARCH_LENGTH.ts";
import { useHost } from "../../../hooks/useHost.ts";
import type { ITeamsResultsProps } from "../interfaces/ITeamsResultsProps.ts";
import { TeamDragArea } from "./TeamDragArea.tsx";
import { TeamList } from "./TeamList.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { useFoundTeams } from "../hooks/useFoundTeams.ts";

/**
 * The top-level teams as a tree, or the teams at any depth that match a
 * search of two characters or more, with members shown also by the members.
 *
 * @param props The search and whether to show members.
 * @returns The teams, or that there are none.
 */
export function TeamsResults({ search, shouldShowMembers }: ITeamsResultsProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const deferredSearch = useDeferredValue(search.trim());
  const isSearching = deferredSearch.length >= MIN_SEARCH_LENGTH;
  const teams = useFoundTeams(deferredSearch, shouldShowMembers);
  const items = teams.data?.pages.flatMap((page) => page.items) ?? [];
  function handleMore(): void {
    void teams.fetchNextPage();
  }
  if (teams.isPending) return <Spinner label={i18n.t("orgAccess.loading")} />;
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<Users />}
        title={t.fixed(isSearching ? "teamsNoMatch" : "teamsEmpty")}
        description={t.fixed(isSearching ? "teamsNoMatchDescription" : "teamsEmptyDescription")}
      />
    );
  }
  return (
    <TeamDragArea>
      <TeamList
        teams={items}
        search={isSearching ? deferredSearch : ""}
        label={t("teamsTitle")}
        isExpandable={!isSearching || shouldShowMembers}
        shouldShowMembers={shouldShowMembers}
        isOpenByDefault={isSearching && shouldShowMembers}
        hasMore={teams.hasNextPage}
        isLoadingMore={teams.isFetchingNextPage}
        onLoadMore={handleMore}
      />
    </TeamDragArea>
  );
}
