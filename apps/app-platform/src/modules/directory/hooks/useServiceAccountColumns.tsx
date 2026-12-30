import type { IServiceAccount } from "@fundusstack/platform-sdk";
import type { IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDate } from "../../../services/formatDate.ts";
import { MutedText } from "../components/MutedText.tsx";
import { OwnerLink } from "../components/OwnerLink.tsx";
import { ServiceAccountName } from "../components/ServiceAccountName.tsx";
import { ServiceAccountStatusBadge } from "../components/ServiceAccountStatusBadge.tsx";
import { useUserNames } from "./useUserNames.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * The columns of the service accounts: the name as a link with the
 * description, the status, the owner, the expiry and the creation.
 *
 * @param search The search whose matches are marked in the names; empty for none.
 * @returns The columns.
 */
export function useServiceAccountColumns(search: string): IDataTableColumn<IServiceAccount>[] {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const { nameOf } = useUserNames();
  const never = t("serviceAccountsNever");
  return [
    {
      id: "name",
      skeleton: "text-with-description",
      header: t.fixed("serviceAccountsColumnsName"),
      cell: (account) => <ServiceAccountName serviceAccount={account} search={search} />,
    },
    {
      id: "status",
      skeleton: "badge",
      header: t.fixed("serviceAccountsColumnsStatus"),
      cell: (account) => <ServiceAccountStatusBadge serviceAccount={account} />,
    },
    {
      id: "owner",
      skeleton: "icon-with-text",
      header: t.fixed("serviceAccountsColumnsOwner"),
      cell: (account) =>
        account.ownerId === undefined ? null : (
          <OwnerLink ownerId={account.ownerId} name={nameOf(account.ownerId)} />
        ),
    },
    {
      id: "expiresAt",
      header: t.fixed("serviceAccountsColumnsExpires"),
      cell: (account) => <MutedText text={formatDate(i18n, account.expiresAt, never)} />,
    },
    {
      id: "createdAt",
      header: t.fixed("serviceAccountsColumnsCreated"),
      align: "end",
      cell: (account) => <MutedText text={formatDate(i18n, account.createdAt, "")} />,
    },
  ];
}
