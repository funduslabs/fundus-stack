import type { IServiceAccount } from "@fundusstack/platform-sdk";
import { useUser } from "@fundusstack/platform-sdk/react";
import { Code, CopyButton, type IDescriptionListItem } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDate } from "../../../services/formatDate.ts";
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
  const owner = useUser(serviceAccount.ownerId);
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
      term: t("serviceAccountsColumnsStatus"),
      details: <ServiceAccountStatusBadge serviceAccount={serviceAccount} />,
    },
    { key: "id", term: t("serviceAccountsDetailId"), details: clientId },
    {
      key: "owner",
      term: t("serviceAccountsColumnsOwner"),
      details: owner.data?.displayName ?? serviceAccount.ownerId ?? "",
    },
    {
      key: "expiresAt",
      term: t("serviceAccountsColumnsExpires"),
      details: formatDate(i18n, serviceAccount.expiresAt, t("serviceAccountsNever")),
    },
    {
      key: "createdAt",
      term: t("serviceAccountsColumnsCreated"),
      details: formatDate(i18n, serviceAccount.createdAt, ""),
    },
  ];
}
