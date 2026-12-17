import type { ServiceAccount } from "@fundusstack/platform-sdk";
import { useUser } from "@fundusstack/platform-sdk/react";
import { Code, CopyButton, type IDescriptionListItem } from "@fundusstack/ui";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDate } from "../../../services/formatDate.ts";
import { ServiceAccountStatusBadge } from "../components/ServiceAccountStatusBadge.tsx";

/**
 * The entries of a service account's overview: status, client ID to copy,
 * owner, expiry and creation.
 *
 * @param serviceAccount The account.
 * @returns The entries of the description list.
 */
export function useServiceAccountOverviewItems(serviceAccount: ServiceAccount): IDescriptionListItem[] {
  const { i18n } = useHost();
  const owner = useUser(serviceAccount.ownerId);
  const clientId = (
    <span className="flex items-center gap-1">
      <Code>{serviceAccount.id}</Code>
      <CopyButton
        value={serviceAccount.id}
        label={i18n.t("serviceAccounts.detail.copyId")}
        copiedLabel={i18n.t("serviceAccounts.credentials.copied")}
        failedLabel={i18n.t("serviceAccounts.credentials.copyFailed")}
        className="size-7"
      />
    </span>
  );
  return [
    {
      key: "status",
      term: i18n.t("serviceAccounts.columns.status"),
      details: <ServiceAccountStatusBadge serviceAccount={serviceAccount} />,
    },
    { key: "id", term: i18n.t("serviceAccounts.detail.id"), details: clientId },
    {
      key: "owner",
      term: i18n.t("serviceAccounts.columns.owner"),
      details: owner.data?.displayName ?? serviceAccount.ownerId ?? "",
    },
    {
      key: "expiresAt",
      term: i18n.t("serviceAccounts.columns.expires"),
      details: formatDate(i18n, serviceAccount.expiresAt, i18n.t("serviceAccounts.never")),
    },
    {
      key: "createdAt",
      term: i18n.t("serviceAccounts.columns.created"),
      details: formatDate(i18n, serviceAccount.createdAt, ""),
    },
  ];
}
