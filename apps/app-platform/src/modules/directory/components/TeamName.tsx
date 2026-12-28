import { Highlight, Link } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import { usePrincipalSelection } from "../hooks/usePrincipalSelection.ts";
import type { ITeamItemProps } from "../interfaces/ITeamItemProps.ts";
import { teamPathOf } from "../services/teamPathOf.ts";

/**
 * The name of a team in a list, with its description. The link covers the
 * row, so a click anywhere but on the row's buttons opens the team, in the drawer
 * of the page if it has one.
 *
 * @param props The team and the search to mark.
 * @returns The name and the description.
 */
export function TeamName({ team, search }: Pick<ITeamItemProps, "team" | "search">): JSX.Element {
  const { isSelected, handleClick } = usePrincipalSelection({ type: "teams", id: team.id });
  return (
    <span className="flex min-w-0 flex-col">
      <Link asChild className="text-fg after:absolute after:inset-0 after:rounded-md hover:no-underline">
        <RouterLink
          draggable={false}
          aria-current={isSelected || undefined}
          onClick={handleClick}
          to={teamPathOf(team.id)}
        >
          <Highlight text={team.name ?? team.id} search={search} />
        </RouterLink>
      </Link>
      {team.description && <span className="truncate text-sm text-fg-muted">{team.description}</span>}
    </span>
  );
}
