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
    { key: "status", term: t("usersStatus"), details: <UserStatusBadge status={attributes.status} /> },
    { key: "email", term: t("invitationsEmail"), details: attributes.email },
    {
      key: "locale",
      term: t("userLocale"),
      details: attributes.locale === undefined ? "–" : i18n.t(`languages.${attributes.locale}`),
    },
    {
      key: "mfa",
      term: t("usersMfa"),
      details: <MfaStatus isEnabled={attributes.isMfaEnabled === true} />,
    },
    {
      key: "lastSignIn",
      term: t("usersLastSignIn"),
      details: formatDateTime(i18n.language, attributes.lastSignInAt),
    },
    {
      key: "createdAt",
      term: t("userCreatedAt"),
      details: formatDateTime(i18n.language, attributes.createdAt),
    },
    { key: "id", term: t("userId"), details: <code className="font-mono text-sm">{userId}</code> },
  ];
}
