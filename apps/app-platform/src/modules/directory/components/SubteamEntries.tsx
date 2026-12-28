import type { JSX } from "react";
import { useSubteamEntries } from "../hooks/useSubteamEntries.ts";
import type { ITeamEntriesArgs } from "../interfaces/ITeamEntriesArgs.ts";
import { TeamEntries } from "./TeamEntries.tsx";

/**
 * The direct subteams of a team in the panel of their tag, read once it shows.
 *
 * @param props The team and how many it has.
 * @returns The list.
 */
export function SubteamEntries(props: ITeamEntriesArgs): JSX.Element {
  return <TeamEntries {...useSubteamEntries(props)} />;
}
