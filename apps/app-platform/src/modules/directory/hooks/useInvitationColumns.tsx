import type { IDataTableColumn } from "@fundusstack/module-sdk/components";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { InvitationRoles } from "../components/InvitationRoles.tsx";
import { InvitationTeams } from "../components/InvitationTeams.tsx";
import type { IInvitation } from "../interfaces/IInvitation.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * The columns of the pending invitations: the address, the teams and roles
 * the person gets, when it was sent and when it expires. The roles only
 * for holders of `platform.view_access`, who may read their names.
 *
 * @returns The columns.
 */
export function useInvitationColumns(): IDataTableColumn<IInvitation>[] {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const canViewAccess = useHolds(PLATFORM_PERMISSIONS.viewAccess);
  const roles: IDataTableColumn<IInvitation> = {
    id: "roles",
    skeleton: "badges",
    header: t.fixed("invitationsRoles"),
    cell: (invitation) => <InvitationRoles invitation={invitation} />,
  };
  return [
    {
      id: "email",
      header: t.fixed("invitationsEmail"),
      className: "font-medium",
      cell: ({ attributes }) => attributes.email,
    },
    {
      id: "teams",
      skeleton: "badges",
      header: t.fixed("invitationsTeams"),
      cell: (invitation) => <InvitationTeams invitation={invitation} />,
    },
    ...(canViewAccess ? [roles] : []),
    {
      id: "createdAt",
      header: t.fixed("invitationsInvitedAt"),
      className: "text-fg-muted",
      cell: ({ attributes }) => formatDateTime(i18n.language, attributes.createdAt),
    },
    {
      id: "expiresAt",
      header: t.fixed("invitationsExpiresAt"),
      className: "text-fg-muted",
      cell: ({ attributes }) => formatDateTime(i18n.language, attributes.expiresAt),
    },
  ];
}
