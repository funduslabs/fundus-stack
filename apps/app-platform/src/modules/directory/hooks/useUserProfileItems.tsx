import type { IDescriptionListItem } from "@fundusstack/ui";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import type { IUserAttributes } from "../interfaces/IUserAttributes.ts";
import { MfaStatus } from "../components/MfaStatus.tsx";
import { UserStatusBadge } from "../components/UserStatusBadge.tsx";

/**
 * The entries of a user's profile.
 *
 * @param userId The user's id.
 * @param attributes The user's attributes as read.
 * @returns The entries of the description list.
 */
export function useUserProfileItems(userId: string, attributes: IUserAttributes): IDescriptionListItem[] {
  const { i18n } = useHost();
  return [
    { key: "status", term: i18n.t("users.status"), details: <UserStatusBadge status={attributes.status} /> },
    { key: "email", term: i18n.t("invitations.email"), details: attributes.email },
    {
      key: "locale",
      term: i18n.t("user.locale"),
      details: attributes.locale === undefined ? "–" : i18n.t(`languages.${attributes.locale}`),
    },
    {
      key: "mfa",
      term: i18n.t("users.mfa"),
      details: <MfaStatus isEnabled={attributes.mfaEnabled === true} />,
    },
    {
      key: "lastSignIn",
      term: i18n.t("users.lastSignIn"),
      details: formatDateTime(i18n.language, attributes.lastSignInAt),
    },
    {
      key: "createdAt",
      term: i18n.t("user.createdAt"),
      details: formatDateTime(i18n.language, attributes.createdAt),
    },
    { key: "id", term: i18n.t("user.id"), details: <code className="font-mono text-sm">{userId}</code> },
  ];
}
