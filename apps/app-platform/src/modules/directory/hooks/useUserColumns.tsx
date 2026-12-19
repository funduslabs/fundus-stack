import type { IUser } from "@fundusstack/platform-sdk";
import { type IDataTableColumn, TableCellText } from "@fundusstack/ui";
import { Link } from "@tanstack/react-router";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { MfaStatus } from "../components/MfaStatus.tsx";
import { UserStatusBadge } from "../components/UserStatusBadge.tsx";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * The columns of the users: the name as a link with the email address, the
 * status, the authenticator app and the last sign-in.
 *
 * @returns The columns.
 */
export function useUserColumns(): IDataTableColumn<IUser>[] {
  const { i18n } = useHost();
  const t = useDirectoryText();
  return [
    {
      id: "displayName",
      header: t("usersName"),
      isSortable: true,
      cell: (user) => (
        <TableCellText
          title={
            <Link to={`/organization/users/${user.id}`} className="rounded-xs hover:underline focus-ring">
              {user.displayName}
            </Link>
          }
          description={user.email}
        />
      ),
    },
    {
      id: "status",
      header: t("usersStatus"),
      cell: (user) => <UserStatusBadge status={user.status} />,
    },
    {
      id: "mfa",
      header: t("usersMfa"),
      cell: (user) => <MfaStatus isEnabled={user.isMfaEnabled === true} />,
    },
    {
      id: "lastSignInAt",
      header: t("usersLastSignIn"),
      isSortable: true,
      align: "end",
      cell: (user) => (
        <span className="text-fg-muted">{formatDateTime(i18n.language, user.lastSignInAt)}</span>
      ),
    },
  ];
}
