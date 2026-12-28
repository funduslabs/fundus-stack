import { useTeams } from "@fundusstack/platform-sdk/react";
import type { IComboboxOption } from "@fundusstack/module-sdk/components";
import { useAllItems } from "../../../hooks/useAllItems.ts";
import type { ITeamOptionsArgs } from "../interfaces/ITeamOptionsArgs.ts";
import { teamAncestryOf } from "../services/teamAncestryOf.ts";
import { teamOptionOf } from "../services/teamOptionOf.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * The teams of the organisation at any depth, by name, to pick the parent of a team.
 *
 * @param args See {@link ITeamOptionsArgs}.
 * @returns The options, a subteam with the teams above it below its name.
 */
export function useTeamOptions({ known, movedId }: ITeamOptionsArgs): IComboboxOption[] {
  const t = useDirectoryText();
  const teams = useAllItems(useTeams({ sort: "name", pageSize: 200 }));
  const byId = new Map(teams.map((team) => [team.id, team]));
  const getPlace = (path: string): string => t("teamsSubteamIn", { path });
  const options = teams.flatMap((team) => {
    const ancestry = teamAncestryOf(team, byId);
    const isInside = [team, ...ancestry].some(({ id }) => id === movedId);
    return isInside ? [] : [teamOptionOf(team, ancestry, getPlace)];
  });
  if (known === undefined || byId.has(known.id)) return options;
  return [{ value: known.id, label: known.name }, ...options];
}
