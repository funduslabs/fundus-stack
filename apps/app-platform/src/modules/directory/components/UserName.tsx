import { Link as UiLink, TableCellText } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import type { IUserStatusCellProps } from "../interfaces/IUserStatusCellProps.ts";
import { OwnUserMark } from "./OwnUserMark.tsx";
import { SyncedUserIcon } from "./SyncedUserIcon.tsx";

/**
 * A user's name as a link to their page, with a mark for the signed-in user and an icon when they are synced, above their email address.
 *
 * @param props The user.
 * @returns The cell's content.
 */
export function UserName({ user }: IUserStatusCellProps): JSX.Element {
  return (
    <TableCellText
      title={
        <span className="flex items-center gap-1.5">
          <UiLink asChild>
            <Link to={`/organization/users/${user.id}`}>{user.displayName}</Link>
          </UiLink>
          <OwnUserMark id={user.id} />
          {user.managedBy != null && <SyncedUserIcon />}
        </span>
      }
      description={user.email}
    />
  );
}
