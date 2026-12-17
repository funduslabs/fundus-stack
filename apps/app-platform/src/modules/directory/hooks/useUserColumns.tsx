import type { User } from "@fundusstack/platform-sdk";
import { type IDataTableColumn, TableCellText } from "@fundusstack/ui";
import { Link } from "@tanstack/react-router";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { MfaStatus } from "../components/MfaStatus.tsx";
import { UserStatusBadge } from "../components/UserStatusBadge.tsx";

/**
 * The columns of the users: the name as a link with the email address, the
 * status, the authenticator app and the last sign-in.
 *
 * @returns The columns.
 */
export function useUserColumns(): IDataTableColumn<User>[] {
  const { i18n } = useHost();
  return [
    {
      id: "displayName",
      header: i18n.t("users.name"),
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
      header: i18n.t("users.status"),
      cell: (user) => <UserStatusBadge status={user.status} />,
    },
    {
      id: "mfa",
      header: i18n.t("users.mfa"),
      cell: (user) => <MfaStatus isEnabled={user.mfaEnabled === true} />,
    },
    {
      id: "lastSignInAt",
      header: i18n.t("users.lastSignIn"),
      isSortable: true,
      align: "end",
      cell: (user) => (
        <span className="text-fg-muted">{formatDateTime(i18n.language, user.lastSignInAt)}</span>
      ),
    },
  ];
}
