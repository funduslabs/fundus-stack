import { useTeams } from "@fundusstack/platform-sdk/react";
import { Button, cn, Expandable } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { TEAM_BRANCH_CLASSES } from "../constants/TEAM_BRANCH_CLASSES.ts";
import { SUBTEAMS_LINE_CLASSES } from "../constants/SUBTEAMS_LINE_CLASSES.ts";
import { TEAM_DROP_TARGET_CLASSES } from "../constants/TEAM_DROP_TARGET_CLASSES.ts";
import type { ITeamItemProps } from "../interfaces/ITeamItemProps.ts";
import type { ITeamListProps } from "../interfaces/ITeamListProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { useTeamDisclosure } from "../hooks/useTeamDisclosure.ts";
import { useTeamItemDrop } from "../hooks/useTeamItemDrop.ts";
import { SubteamsToggle } from "./SubteamsToggle.tsx";
import { TeamMembersBranch } from "./TeamMembersBranch.tsx";
import { TeamRow } from "./TeamRow.tsx";
import { TeamRowsSkeleton } from "./TeamRowsSkeleton.tsx";

/**
 * Teams as a nested list: each row opens its team and, when expandable and
 * there is something below it, a small line that says what and shows it.
 *
 * @param props The teams, the list's name and the next page.
 * @returns The list.
 */
export function TeamList({
  teams,
  search = "",
  label,
  isExpandable,
  shouldShowMembers = false,
  isOpenByDefault = false,
  isNested = false,
  hasMore,
  isLoadingMore,
  onLoadMore,
}: ITeamListProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <>
      <ul aria-label={label} className={cn("flex flex-col", isNested ? "gap-1" : "gap-3")}>
        {teams.map((team) => (
          <TeamItem
            key={team.id}
            team={team}
            search={search}
            isExpandable={isExpandable}
            shouldShowMembers={shouldShowMembers}
            isOpenByDefault={isOpenByDefault}
          />
        ))}
      </ul>
      {hasMore && (
        <Button variant="ghost" className="mt-2" isLoading={isLoadingMore} onClick={onLoadMore}>
          {i18n.fixed("orgAccess.loadMore")}
        </Button>
      )}
    </>
  );
}

/**
 * One team, with the line that opens it and, while open, its subteams and, if wanted, its members below it. The line
 * still counts the members while it folds away with them.
 *
 * @param props The team, whether it can show what is below it, and whether it does from the start.
 * @returns The item of the list.
 */
function TeamItem(props: ITeamItemProps): JSX.Element {
  const { team, search, shouldShowMembers } = props;
  const disclosure = useTeamDisclosure(props);
  const { hasSubteams, hasMembers, canToggle, isOpen, toggle } = disclosure;
  const { isTarget, itemProps } = useTeamItemDrop(team, disclosure);
  return (
    <li
      data-team={team.id}
      {...itemProps}
      className={cn("rounded-md transition-[background-color,box-shadow] duration-150", {
        [TEAM_DROP_TARGET_CLASSES]: isTarget,
      })}
    >
      <TeamRow team={team} search={search} isDropTarget={isTarget} />
      <div className="ps-9">
        <Expandable isOpen={canToggle} className={cn(TEAM_BRANCH_CLASSES, "mt-0 ps-0 pt-1")}>
          <SubteamsToggle
            team={team}
            hasMembers={hasMembers || !canToggle}
            isOpen={isOpen}
            onToggle={toggle}
          />
        </Expandable>
        <Expandable
          isOpen={isOpen}
          className={cn(TEAM_BRANCH_CLASSES, SUBTEAMS_LINE_CLASSES, "mt-0 gap-0 ps-0", {
            "pt-1": hasSubteams,
            "[&>ul>li:last-child]:before:opacity-0": !hasMembers,
          })}
        >
          {hasSubteams && <SubteamList team={team} search={search} shouldShowMembers={shouldShowMembers} />}
          <TeamMembersBranch team={team} search={search} shouldShowMembers={shouldShowMembers} />
        </Expandable>
      </div>
    </li>
  );
}

/**
 * The subteams of a team, read when it is opened.
 *
 * @param props The team and whether the subteams show their members.
 * @returns The subteams, or that there are none.
 */
function SubteamList({
  team,
  search,
  shouldShowMembers,
}: Pick<ITeamItemProps, "team" | "search" | "shouldShowMembers">): JSX.Element {
  const t = useDirectoryText();
  const subteams = useTeams({ filter: { parent: [team.id] }, sort: "name" });
  function handleMore(): void {
    void subteams.fetchNextPage();
  }
  if (subteams.isPending) return <TeamRowsSkeleton kind="teams" count={team.counts?.subteams} />;
  const items = subteams.data?.pages.flatMap((page) => page.items) ?? [];
  if (items.length === 0) return <p className="py-1.5 text-sm text-fg-muted">{t.fixed("teamsNoSubteams")}</p>;
  return (
    <TeamList
      teams={items}
      search={search}
      label={t("teamsSubteamsOf", { name: team.name ?? team.id })}
      isExpandable
      isNested
      shouldShowMembers={shouldShowMembers}
      hasMore={subteams.hasNextPage}
      isLoadingMore={subteams.isFetchingNextPage}
      onLoadMore={handleMore}
    />
  );
}
