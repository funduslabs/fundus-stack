import type { JSX } from "react";
import { useTeamMemberEntries } from "../hooks/useTeamMemberEntries.ts";
import type { ITeamEntriesArgs } from "../interfaces/ITeamEntriesArgs.ts";
import { TeamEntries } from "./TeamEntries.tsx";

/**
 * The direct members of a team in the panel of their tag, read once it shows.
 *
 * @param props The team and how many it has.
 * @returns The list.
 */
export function TeamMemberEntries(props: ITeamEntriesArgs): JSX.Element {
  return <TeamEntries {...useTeamMemberEntries(props)} />;
}
