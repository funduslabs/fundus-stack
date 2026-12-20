import type { JSX } from "react";
import type { IUserStatusCellProps } from "../interfaces/IUserStatusCellProps.ts";
import { BreakGlassBadge } from "./BreakGlassBadge.tsx";
import { UserStatusBadge } from "./UserStatusBadge.tsx";

/**
 * The status of a user in the list, with a mark for a break-glass account.
 *
 * @param props The user of the row.
 * @returns The badges.
 */
export function UserStatusCell({ user }: IUserStatusCellProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <UserStatusBadge status={user.status} />
      {user.isBreakGlass === true && <BreakGlassBadge />}
    </div>
  );
}
