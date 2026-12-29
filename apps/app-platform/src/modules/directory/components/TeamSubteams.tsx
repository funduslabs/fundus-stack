import { useTeams } from "@fundusstack/platform-sdk/react";
import { Spinner } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ITeamSubteamsProps } from "../interfaces/ITeamSubteamsProps.ts";
import { TeamList } from "./TeamList.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The direct subteams of a team, each with its own subteams on demand.
 *
 * @param props The team.
 * @returns The subteams, or that there are none.
 */
export function TeamSubteams({ team }: ITeamSubteamsProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const subteams = useTeams({ filter: { parent: [team.id] }, sort: "name" });
  function handleMore(): void {
    void subteams.fetchNextPage();
  }
  if (subteams.isPending) return <Spinner label={i18n.t("orgAccess.loading")} />;
  const items = subteams.data?.pages.flatMap((page) => page.items) ?? [];
  if (items.length === 0) return <p className="text-base text-fg-muted">{t.fixed("teamsNoSubteams")}</p>;
  return (
    <TeamList
      teams={items}
      label={t("teamsSubteamsOf", { name: team.name })}
      isExpandable
      hasMore={subteams.hasNextPage}
      isLoadingMore={subteams.isFetchingNextPage}
      onLoadMore={handleMore}
    />
  );
}
