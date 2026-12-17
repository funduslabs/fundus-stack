import type { Team } from "@fundusstack/platform-sdk";
import { useTeams } from "@fundusstack/platform-sdk/react";
import { Badge, Button, IconButton, Link, Spinner } from "@fundusstack/ui";
import { Link as RouterLink } from "@tanstack/react-router";
import { ChevronDown, ChevronRight } from "lucide-react";
import { type JSX, useId, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ITeamListProps } from "../interfaces/ITeamListProps.ts";
import { teamPathOf } from "../services/teamPathOf.ts";

/**
 * Teams as a nested list: each links to its page and, when expandable, has
 * a disclosure button that reads and shows its subteams.
 *
 * @param props The teams, the list's name and the next page.
 * @returns The list.
 */
export function TeamList({
  teams,
  label,
  isExpandable,
  hasMore,
  isLoadingMore,
  onLoadMore,
}: ITeamListProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <>
      <ul aria-label={label} className="flex flex-col gap-1">
        {teams.map((team) => (
          <TeamItem key={team.id} team={team} isExpandable={isExpandable} />
        ))}
      </ul>
      {hasMore && (
        <Button variant="ghost" className="mt-2" isLoading={isLoadingMore} onClick={onLoadMore}>
          {i18n.t("orgAccess.loadMore")}
        </Button>
      )}
    </>
  );
}

/**
 * One team, with its subteams below it while open.
 *
 * @param props The team and whether it can show its subteams.
 * @returns The item of the list.
 */
function TeamItem({
  team,
  isExpandable,
}: {
  readonly team: Team;
  readonly isExpandable: boolean;
}): JSX.Element {
  const { i18n } = useHost();
  const [isOpen, setIsOpen] = useState(false);
  const subteamsId = useId();
  const name = team.name ?? team.id;
  function handleToggle(): void {
    setIsOpen(!isOpen);
  }
  return (
    <li data-team={team.id}>
      <div className="flex items-center gap-2 rounded-md px-1 py-1.5 hover:bg-hover">
        {isExpandable ? (
          <SubteamsToggle name={name} isOpen={isOpen} controls={subteamsId} onToggle={handleToggle} />
        ) : null}
        <span className="flex min-w-0 flex-col">
          <Link asChild>
            <RouterLink to={teamPathOf(team.id)}>{name}</RouterLink>
          </Link>
          {team.description && <span className="truncate text-sm text-fg-muted">{team.description}</span>}
        </span>
        {team.managedBy != null && <Badge tone="info">{i18n.t("orgAccess.teams.managed")}</Badge>}
      </div>
      {isOpen && (
        <div id={subteamsId} className="ms-5 border-s border-border ps-3">
          <SubteamList team={team} />
        </div>
      )}
    </li>
  );
}

/**
 * Shows or hides the subteams of a team.
 *
 * @param props The team's name, whether its subteams show, their element and the toggle.
 * @returns The disclosure button.
 */
function SubteamsToggle({
  name,
  isOpen,
  controls,
  onToggle,
}: {
  readonly name: string;
  readonly isOpen: boolean;
  readonly controls: string;
  readonly onToggle: () => void;
}): JSX.Element {
  const { i18n } = useHost();
  return (
    <IconButton
      label={i18n.t(isOpen ? "orgAccess.teams.hideSubteams" : "orgAccess.teams.showSubteams", { name })}
      icon={isOpen ? <ChevronDown /> : <ChevronRight />}
      size="sm"
      aria-expanded={isOpen}
      aria-controls={isOpen ? controls : undefined}
      onClick={onToggle}
    />
  );
}

/**
 * The subteams of a team, read when it is opened.
 *
 * @param props The team.
 * @returns The subteams, or that there are none.
 */
function SubteamList({ team }: { readonly team: Team }): JSX.Element {
  const { i18n } = useHost();
  const subteams = useTeams({ filter: { parent: [team.id] }, sort: "name" });
  function handleMore(): void {
    void subteams.fetchNextPage();
  }
  if (subteams.isPending) return <Spinner label={i18n.t("orgAccess.loading")} />;
  const items = subteams.data?.pages.flatMap((page) => page.items) ?? [];
  if (items.length === 0)
    return <p className="py-1.5 text-sm text-fg-muted">{i18n.t("orgAccess.teams.noSubteams")}</p>;
  return (
    <TeamList
      teams={items}
      label={i18n.t("orgAccess.teams.subteamsOf", { name: team.name ?? team.id })}
      isExpandable
      hasMore={subteams.hasNextPage}
      isLoadingMore={subteams.isFetchingNextPage}
      onLoadMore={handleMore}
    />
  );
}
