import type { IServiceAccount } from "@fundusstack/platform-sdk";
import type { IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { PrincipalLink } from "../../../components/PrincipalLink.tsx";
import { formatDate } from "../../../services/formatDate.ts";
import { MutedText } from "../components/MutedText.tsx";
import { ServiceAccountName } from "../components/ServiceAccountName.tsx";
import { ServiceAccountStatusBadge } from "../components/ServiceAccountStatusBadge.tsx";
import { useUserNames } from "./useUserNames.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * The columns of the service accounts: the name as a link with the
 * description, the status, the owner, the expiry and the creation.
 *
 * @returns The columns.
 */
export function useServiceAccountColumns(): IDataTableColumn<IServiceAccount>[] {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const { nameOf } = useUserNames();
  const never = t("serviceAccountsNever");
  return [
    {
      id: "name",
      header: t("serviceAccountsColumnsName"),
      cell: (account) => <ServiceAccountName serviceAccount={account} />,
    },
    {
      id: "status",
      header: t("serviceAccountsColumnsStatus"),
      cell: (account) => <ServiceAccountStatusBadge serviceAccount={account} />,
    },
    {
      id: "owner",
      header: t("serviceAccountsColumnsOwner"),
      cell: (account) =>
        account.ownerId === undefined ? null : (
          <PrincipalLink principal={{ type: "users", id: account.ownerId }} name={nameOf(account.ownerId)} />
        ),
    },
    {
      id: "expiresAt",
      header: t("serviceAccountsColumnsExpires"),
      cell: (account) => <MutedText text={formatDate(i18n, account.expiresAt, never)} />,
    },
    {
      id: "createdAt",
      header: t("serviceAccountsColumnsCreated"),
      align: "end",
      cell: (account) => <MutedText text={formatDate(i18n, account.createdAt, "")} />,
    },
  ];
}
