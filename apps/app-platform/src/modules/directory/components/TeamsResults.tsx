import { useTeams } from "@fundusstack/platform-sdk/react";
import { EmptyState, Spinner } from "@fundusstack/module-sdk/components";
import { Users } from "lucide-react";
import { type JSX, useDeferredValue } from "react";
import { MIN_SEARCH_LENGTH } from "../../../constants/MIN_SEARCH_LENGTH.ts";
import { useHost } from "../../../hooks/useHost.ts";
import type { ITeamsResultsProps } from "../interfaces/ITeamsResultsProps.ts";
import { TeamList } from "./TeamList.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The top-level teams as a tree, or the teams at any depth that match a
 * search of two characters or more.
 *
 * @param props The search.
 * @returns The teams, or that there are none.
 */
export function TeamsResults({ search }: ITeamsResultsProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const deferredSearch = useDeferredValue(search.trim());
  const isSearching = deferredSearch.length >= MIN_SEARCH_LENGTH;
  const teams = useTeams(
    isSearching
      ? { filter: { search: deferredSearch }, sort: "name" }
      : { filter: { parent: [null] }, sort: "name" },
  );
  const items = teams.data?.pages.flatMap((page) => page.items) ?? [];
  function handleMore(): void {
    void teams.fetchNextPage();
  }
  if (teams.isPending) return <Spinner label={i18n.t("orgAccess.loading")} />;
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<Users />}
        title={t(isSearching ? "teamsNoMatch" : "teamsEmpty")}
        description={t(isSearching ? "teamsNoMatchDescription" : "teamsEmptyDescription")}
      />
    );
  }
  return (
    <TeamList
      teams={items}
      label={t("teamsTitle")}
      isExpandable={!isSearching}
      hasMore={teams.hasNextPage}
      isLoadingMore={teams.isFetchingNextPage}
      onLoadMore={handleMore}
    />
  );
}
