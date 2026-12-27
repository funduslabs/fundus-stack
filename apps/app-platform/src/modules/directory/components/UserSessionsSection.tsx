import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IResourceObject } from "../../../interfaces/IResourceObject.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { CredentialSection } from "./CredentialSection.tsx";
import { EndAllSessionsButton } from "./EndAllSessionsButton.tsx";
import { EndUserSessionButton } from "./EndUserSessionButton.tsx";
import type { IUserCredentialSectionProps } from "../interfaces/IUserCredentialSectionProps.ts";
import type { IUserSessionAttributes } from "../interfaces/IUserSessionAttributes.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { SESSION_METHOD_TEXTS } from "../constants/SESSION_METHOD_TEXTS.ts";

/**
 * A user's browser sessions; the user and admins end one but the current,
 * and an admin ends every session of another user.
 *
 * @param props The user, the query of the sessions and the change.
 * @returns The section.
 */
export function UserSessionsSection(props: IUserCredentialSectionProps<IUserSessionAttributes>): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const { userId, name, act } = props;
  const getAction = (session: IResourceObject<IUserSessionAttributes>): JSX.Element | null =>
    session.attributes.isCurrent ? null : (
      <EndUserSessionButton userId={userId} name={name} act={act} session={session} />
    );
  return (
    <CredentialSection
      title={t("credentialsSessionsTitle")}
      description={t("credentialsSessionsDescription")}
      query={props.query}
      columns={[
        t("credentialsMethod"),
        t("credentialsLastActive"),
        t("credentialsAddress"),
        t("credentialsDevice"),
      ]}
      empty={t("credentialsNoSessions")}
      getCells={({ attributes }) => [
        <span key="method" className="flex items-center gap-2">
          {t(SESSION_METHOD_TEXTS[attributes.method])}
          {attributes.isCurrent && <Badge tone="data">{t("credentialsCurrent")}</Badge>}
        </span>,
        formatDateTime(i18n.language, attributes.lastActiveAt),
        attributes.ipAddress ?? "–",
        <span key="device" className="block max-w-64 truncate" title={attributes.userAgent ?? undefined}>
          {attributes.userAgent ?? "–"}
        </span>,
      ]}
      getAction={props.canManage || props.isSelf ? getAction : undefined}
      actions={
        props.canManage && !props.isSelf ? (
          <EndAllSessionsButton userId={userId} name={name} act={act} />
        ) : undefined
      }
    />
  );
}
