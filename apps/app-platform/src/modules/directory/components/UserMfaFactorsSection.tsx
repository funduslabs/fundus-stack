import { Badge } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { ConfirmDialog } from "../../../components/ConfirmDialog.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { CredentialSection } from "./CredentialSection.tsx";
import type { IMfaFactorAttributes } from "../interfaces/IMfaFactorAttributes.ts";
import type { IUserCredentialSectionProps } from "../interfaces/IUserCredentialSectionProps.ts";
import { useMfaFactorRowActions } from "../hooks/useMfaFactorRowActions.tsx";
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
  const { getRowActions, confirmation, close } = useMfaFactorRowActions(props);
  return (
    <>
      <CredentialSection
        title={t("credentialsMfaTitle")}
        description={t.fixed("credentialsMfaDescription")}
        query={props.query}
        columns={[t("credentialsName"), t("usersStatus"), t("credentialsLastUsed")]}
        skeletons={["text", "badge", "text"]}
        empty={t("credentialsNoMfa")}
        getCells={({ attributes }) => [
          attributes.name,
          <Badge key="status" tone={attributes.status === "active" ? "success" : "neutral"}>
            {t.fixed(MFA_FACTOR_STATUS_TEXTS[attributes.status])}
          </Badge>,
          formatDateTime(i18n.language, attributes.lastUsedAt),
        ]}
        getRowLabel={({ attributes }) => attributes.name}
        getRowActions={getRowActions}
      />
      <ConfirmDialog confirmation={confirmation} onClose={close} />
    </>
  );
}
