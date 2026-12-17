import type { ServiceAccount } from "@fundusstack/platform-sdk";
import type { IDataTableColumn } from "@fundusstack/ui";
import { useHost } from "../../../hooks/useHost.ts";
import { PrincipalLink } from "../../../components/PrincipalLink.tsx";
import { formatDate } from "../../../services/formatDate.ts";
import { MutedText } from "../components/MutedText.tsx";
import { ServiceAccountName } from "../components/ServiceAccountName.tsx";
import { ServiceAccountStatusBadge } from "../components/ServiceAccountStatusBadge.tsx";
import { useUserNames } from "./useUserNames.ts";

/**
 * The columns of the service accounts: the name as a link with the
 * description, the status, the owner, the expiry and the creation.
 *
 * @returns The columns.
 */
export function useServiceAccountColumns(): IDataTableColumn<ServiceAccount>[] {
  const { i18n } = useHost();
  const { nameOf } = useUserNames();
  const never = i18n.t("serviceAccounts.never");
  return [
    {
      id: "name",
      header: i18n.t("serviceAccounts.columns.name"),
      cell: (account) => <ServiceAccountName serviceAccount={account} />,
    },
    {
      id: "status",
      header: i18n.t("serviceAccounts.columns.status"),
      cell: (account) => <ServiceAccountStatusBadge serviceAccount={account} />,
    },
    {
      id: "owner",
      header: i18n.t("serviceAccounts.columns.owner"),
      cell: (account) =>
        account.ownerId === undefined ? null : (
          <PrincipalLink principal={{ type: "users", id: account.ownerId }} name={nameOf(account.ownerId)} />
        ),
    },
    {
      id: "expiresAt",
      header: i18n.t("serviceAccounts.columns.expires"),
      cell: (account) => <MutedText text={formatDate(i18n, account.expiresAt, never)} />,
    },
    {
      id: "createdAt",
      header: i18n.t("serviceAccounts.columns.created"),
      align: "end",
      cell: (account) => <MutedText text={formatDate(i18n, account.createdAt, "")} />,
    },
  ];
}
