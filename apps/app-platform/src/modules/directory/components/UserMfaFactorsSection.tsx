import { Badge } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IResourceObject } from "../../../interfaces/IResourceObject.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { CredentialSection } from "./CredentialSection.tsx";
import type { IMfaFactorAttributes } from "../interfaces/IMfaFactorAttributes.ts";
import type { IUserCredentialSectionProps } from "../interfaces/IUserCredentialSectionProps.ts";
import { ResetMfaButton } from "./ResetMfaButton.tsx";

/**
 * A user's authenticator apps; an admin resets one of another user.
 *
 * @param props The user, the query of the apps and the change.
 * @returns The section.
 */
export function UserMfaFactorsSection(props: IUserCredentialSectionProps<IMfaFactorAttributes>): JSX.Element {
  const { i18n } = useHost();
  const getAction = (factor: IResourceObject<IMfaFactorAttributes>): JSX.Element => (
    <ResetMfaButton userId={props.userId} name={props.name} act={props.act} factor={factor} />
  );
  return (
    <CredentialSection
      title={i18n.t("credentials.mfaTitle")}
      description={i18n.t("credentials.mfaDescription")}
      query={props.query}
      columns={[i18n.t("credentials.name"), i18n.t("users.status"), i18n.t("credentials.lastUsed")]}
      empty={i18n.t("credentials.noMfa")}
      getCells={({ attributes }) => [
        attributes.name,
        <Badge key="status" tone={attributes.status === "active" ? "success" : "neutral"}>
          {i18n.t(`credentials.mfaStatuses.${attributes.status}`)}
        </Badge>,
        formatDateTime(i18n.language, attributes.lastUsedAt),
      ]}
      getAction={props.canManage && !props.isSelf ? getAction : undefined}
    />
  );
}
