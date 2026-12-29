import type { IDescriptionListItem } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import type { IUserAttributes } from "../interfaces/IUserAttributes.ts";
import { MfaStatus } from "../components/MfaStatus.tsx";
import { UserStatusBadge } from "../components/UserStatusBadge.tsx";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * The entries of a user's profile.
 *
 * @param userId The user's id.
 * @param attributes The user's attributes as read.
 * @returns The entries of the description list.
 */
export function useUserProfileItems(userId: string, attributes: IUserAttributes): IDescriptionListItem[] {
  const { i18n } = useHost();
  const t = useDirectoryText();
  return [
    { key: "status", term: t.fixed("usersStatus"), details: <UserStatusBadge status={attributes.status} /> },
    { key: "email", term: t.fixed("invitationsEmail"), details: attributes.email },
    {
      key: "locale",
      term: t.fixed("userLocale"),
      details: attributes.locale === undefined ? "–" : i18n.fixed(`languages.${attributes.locale}`),
    },
    {
      key: "mfa",
      term: t.fixed("usersMfa"),
      details: <MfaStatus isEnabled={attributes.isMfaEnabled === true} />,
    },
    {
      key: "lastSignIn",
      term: t.fixed("usersLastSignIn"),
      details: formatDateTime(i18n.language, attributes.lastSignInAt),
    },
    {
      key: "createdAt",
      term: t.fixed("userCreatedAt"),
      details: formatDateTime(i18n.language, attributes.createdAt),
    },
    { key: "id", term: t.fixed("userId"), details: <code className="font-mono text-sm">{userId}</code> },
  ];
}
