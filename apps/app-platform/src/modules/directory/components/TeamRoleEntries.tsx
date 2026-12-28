import type { JSX } from "react";
import { useTeamRoleEntries } from "../hooks/useTeamRoleEntries.ts";
import type { ITeamEntriesArgs } from "../interfaces/ITeamEntriesArgs.ts";
import { TeamEntries } from "./TeamEntries.tsx";

/**
 * The roles of a team in the panel of their tag, read once it shows.
 *
 * @param props The team and how many it has.
 * @returns The list.
 */
export function TeamRoleEntries({ teamId }: ITeamEntriesArgs): JSX.Element {
  return <TeamEntries {...useTeamRoleEntries(teamId)} />;
}
