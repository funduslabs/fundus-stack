import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IResourceObject } from "../../../interfaces/IResourceObject.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { CredentialSection } from "./CredentialSection.tsx";
import type { IMfaFactorAttributes } from "../interfaces/IMfaFactorAttributes.ts";
import type { IUserCredentialSectionProps } from "../interfaces/IUserCredentialSectionProps.ts";
import { ResetMfaButton } from "./ResetMfaButton.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { MFA_FACTOR_STATUS_TEXTS } from "../constants/MFA_FACTOR_STATUS_TEXTS.ts";

/**
 * A user's authenticator apps; an admin resets one of another user.
 *
 * @param props The user, the query of the apps and the change.
 * @returns The section.
 */
export function UserMfaFactorsSection(props: IUserCredentialSectionProps<IMfaFactorAttributes>): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const getAction = (factor: IResourceObject<IMfaFactorAttributes>): JSX.Element => (
    <ResetMfaButton userId={props.userId} name={props.name} act={props.act} factor={factor} />
  );
  return (
    <CredentialSection
      title={t("credentialsMfaTitle")}
      description={t("credentialsMfaDescription")}
      query={props.query}
      columns={[t("credentialsName"), t("usersStatus"), t("credentialsLastUsed")]}
      empty={t("credentialsNoMfa")}
      getCells={({ attributes }) => [
        attributes.name,
        <Badge key="status" tone={attributes.status === "active" ? "success" : "neutral"}>
          {t(MFA_FACTOR_STATUS_TEXTS[attributes.status])}
        </Badge>,
        formatDateTime(i18n.language, attributes.lastUsedAt),
      ]}
      getAction={props.canManage && !props.isSelf ? getAction : undefined}
    />
  );
}
