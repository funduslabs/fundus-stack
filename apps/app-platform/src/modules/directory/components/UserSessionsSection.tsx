import { Badge } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IResourceObject } from "../../../interfaces/IResourceObject.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { CredentialSection } from "./CredentialSection.tsx";
import { EndAllSessionsButton } from "./EndAllSessionsButton.tsx";
import { EndUserSessionButton } from "./EndUserSessionButton.tsx";
import type { IUserCredentialSectionProps } from "../interfaces/IUserCredentialSectionProps.ts";
import type { IUserSessionAttributes } from "../interfaces/IUserSessionAttributes.ts";

/**
 * A user's browser sessions; the user and admins end one but the current,
 * and an admin ends every session of another user.
 *
 * @param props The user, the query of the sessions and the change.
 * @returns The section.
 */
export function UserSessionsSection(props: IUserCredentialSectionProps<IUserSessionAttributes>): JSX.Element {
  const { i18n } = useHost();
  const { userId, name, act } = props;
  const getAction = (session: IResourceObject<IUserSessionAttributes>): JSX.Element | null =>
    session.attributes.current ? null : (
      <EndUserSessionButton userId={userId} name={name} act={act} session={session} />
    );
  return (
    <CredentialSection
      title={i18n.t("credentials.sessionsTitle")}
      description={i18n.t("credentials.sessionsDescription")}
      query={props.query}
      columns={[
        i18n.t("credentials.method"),
        i18n.t("credentials.lastActive"),
        i18n.t("credentials.address"),
        i18n.t("credentials.device"),
      ]}
      empty={i18n.t("credentials.noSessions")}
      getCells={({ attributes }) => [
        <span key="method" className="flex items-center gap-2">
          {i18n.t(`credentials.methods.${attributes.method}`)}
          {attributes.current && <Badge tone="data">{i18n.t("credentials.current")}</Badge>}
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
