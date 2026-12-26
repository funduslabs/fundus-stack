import { Alert, Page, PageHeader } from "@fundusstack/module-sdk/components";
import { Link } from "@tanstack/react-router";
import type { JSX } from "react";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useHost } from "../../../hooks/useHost.ts";
import type { IUserDetailsProps } from "../interfaces/IUserDetailsProps.ts";
import { MANAGE_USERS } from "../constants/MANAGE_USERS.ts";
import { UserActions } from "./UserActions.tsx";
import { UserBreadcrumb } from "./UserBreadcrumb.tsx";
import { UserBreakGlassSection } from "./UserBreakGlassSection.tsx";
import { UserCredentials } from "./UserCredentials.tsx";
import { UserProfileSection } from "./UserProfileSection.tsx";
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
        breadcrumb={<UserBreadcrumb name={name} />}
        back={{ label: t("usersTitle"), link: <Link to="/organization/users" /> }}
        title={name}
        description={attributes.email}
        actions={actions}
      />
      {isManaged && (
        <Alert tone="info" className="mb-6">
          {t("userManaged", { connector: attributes.managedBy })}
        </Alert>
      )}
      <UserProfileSection userId={userId} attributes={attributes} />
      <UserBreakGlassSection userId={userId} document={document} name={name} canManage={canManage} />
      {/* `user#view_credentials` is the user and admins; for anyone else the API answers 403. */}
      {(canManage || isSelf) && (
        <UserCredentials userId={userId} name={name} canManage={canManage} isSelf={isSelf} />
      )}
    </Page>
  );
}
