import type { JSX } from "react";
import { useMemberRoleEntries } from "../hooks/useMemberRoleEntries.ts";
import type { IMemberRoleEntriesProps } from "../interfaces/IMemberRoleEntriesProps.ts";
import { TeamEntries } from "./TeamEntries.tsx";

/**
 * The roles of a member in the panel of their tag, with the teams they come from, read once it shows.
 *
 * @param props The roles.
 * @returns The list.
 */
export function MemberRoleEntries({ roles }: IMemberRoleEntriesProps): JSX.Element {
  return <TeamEntries {...useMemberRoleEntries(roles)} />;
}
