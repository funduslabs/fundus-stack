import { Alert } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { MANAGE_USERS } from "../constants/MANAGE_USERS.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import type { IUserDetailsProps } from "../interfaces/IUserDetailsProps.ts";
import { UserBreakGlassSection } from "./UserBreakGlassSection.tsx";
import { UserCredentials } from "./UserCredentials.tsx";
import { UserProfileSection } from "./UserProfileSection.tsx";

/**
 * What there is to know about a user, on their page and in the drawer: the profile, whether they are a break-glass
 * account, and their authenticator apps and sessions.
 *
 * @param props The user's id and the user as read.
 * @returns The sections.
 */
export function UserSections({ userId, document }: IUserDetailsProps): JSX.Element {
  const { session } = useHost();
  const t = useDirectoryText();
  const canManage = useHolds(MANAGE_USERS);
  const { attributes } = document.data;
  const name = attributes.displayName ?? userId;
  const isSelf = userId === session.principal.id;
  return (
    <>
      {attributes.managedBy != null && (
        <Alert tone="external" className="mb-6">
          {t("userManaged", { connector: attributes.managedBy })}
        </Alert>
      )}
      <UserProfileSection userId={userId} attributes={attributes} />
      <UserBreakGlassSection userId={userId} document={document} name={name} canManage={canManage} />
      {/* `user#view_credentials` is the user and admins; for anyone else the API answers 403. */}
      {(canManage || isSelf) && (
        <UserCredentials userId={userId} name={name} canManage={canManage} isSelf={isSelf} />
      )}
    </>
  );
}
