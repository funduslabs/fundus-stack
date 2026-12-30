import { Page, PageHeader } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useHost } from "../../../hooks/useHost.ts";
import type { IUserDetailsProps } from "../interfaces/IUserDetailsProps.ts";
import { MANAGE_USERS } from "../constants/MANAGE_USERS.ts";
import { OwnUserMark } from "./OwnUserMark.tsx";
import { UserActions } from "./UserActions.tsx";
import { UserSections } from "./UserSections.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * A user as read: the header with the admin's actions, the profile, whether
 * they are a break-glass account and the credentials the platform shows to
 * the viewer. A user a connector maintains has no actions, but admins can
 * still mark them as a break-glass account.
 *
 * @param props The user's id and the user as read.
 * @returns The page.
 */
export function UserDetails({ userId, document }: IUserDetailsProps): JSX.Element {
  const { session } = useHost();
  const t = useDirectoryText();
  const canManage = useHolds(MANAGE_USERS);
  const { attributes } = document.data;
  const name = attributes.displayName ?? userId;
  const isManaged = attributes.managedBy !== null && attributes.managedBy !== undefined;
  const isSelf = userId === session.principal.id;
  const actions =
    canManage && !isManaged ? (
      <UserActions userId={userId} document={document} name={name} isSelf={isSelf} />
    ) : undefined;
  return (
    <Page>
      <PageHeader
        back={{ label: t("usersTitle"), link: <Link to="/organization/users" /> }}
        title={
          <>
            {name} <OwnUserMark id={userId} />
          </>
        }
        description={attributes.email}
        actions={actions}
      />
      <UserSections userId={userId} document={document} />
    </Page>
  );
}
