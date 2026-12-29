import type { JSX } from "react";
import { PermissionTag } from "../../../components/PermissionTag.tsx";
import { useAllPermissions } from "../../../hooks/useAllPermissions.ts";
import type { ITeamEntriesArgs } from "../interfaces/ITeamEntriesArgs.ts";
import { TeamPermissionList } from "./TeamPermissionList.tsx";

/**
 * How many permissions a team confers on its members, as a tag that opens a panel with them.
 *
 * @param props The team and the number.
 * @returns The tag, or nothing for none.
 */
export function TeamPermissionCount({ teamId, count }: ITeamEntriesArgs): JSX.Element | null {
  const catalogue = useAllPermissions();
  if (count === 0) return null;
  const isEvery = catalogue.data !== undefined && count >= catalogue.data.length;
  return (
    <span className="relative z-1">
      <PermissionTag count={count} isEvery={isEvery}>
        <TeamPermissionList teamId={teamId} />
      </PermissionTag>
    </span>
  );
}
