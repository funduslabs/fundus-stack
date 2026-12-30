import type { IServiceAccount } from "@fundusstack/platform-sdk";
import { Code, CopyButton, type IDescriptionListItem } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDate } from "../../../services/formatDate.ts";
import { ServiceAccountOwner } from "../components/ServiceAccountOwner.tsx";
import { ServiceAccountStatusBadge } from "../components/ServiceAccountStatusBadge.tsx";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * The entries of a service account's overview: status, client ID to copy,
 * owner, expiry and creation.
 *
 * @param serviceAccount The account.
 * @returns The entries of the description list.
 */
export function useServiceAccountOverviewItems(serviceAccount: IServiceAccount): IDescriptionListItem[] {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const clientId = (
    <span className="flex items-center gap-1">
      <Code>{serviceAccount.id}</Code>
      <CopyButton
        value={serviceAccount.id}
        label={t("serviceAccountsDetailCopyId")}
        copiedLabel={t("serviceAccountsCredentialsCopied")}
        failedLabel={t("serviceAccountsCredentialsCopyFailed")}
        className="size-7"
      />
    </span>
  );
  return [
    {
      key: "status",
      term: t.fixed("serviceAccountsColumnsStatus"),
      details: <ServiceAccountStatusBadge serviceAccount={serviceAccount} />,
    },
    { key: "id", term: t.fixed("serviceAccountsDetailId"), details: clientId },
    {
      key: "owner",
      term: t.fixed("serviceAccountsColumnsOwner"),
      details:
        serviceAccount.ownerId === undefined ? "" : <ServiceAccountOwner ownerId={serviceAccount.ownerId} />,
    },
    {
      key: "expiresAt",
      term: t.fixed("serviceAccountsColumnsExpires"),
      details: formatDate(i18n, serviceAccount.expiresAt, t("serviceAccountsNever")),
    },
    {
      key: "createdAt",
      term: t.fixed("serviceAccountsColumnsCreated"),
      details: formatDate(i18n, serviceAccount.createdAt, ""),
    },
  ];
}
