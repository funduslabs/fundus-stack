import type { ServiceAccountCredential } from "@fundusstack/platform-sdk";
import type { IDataTableColumn } from "@fundusstack/ui";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDate } from "../../../services/formatDate.ts";
import { ClientCredentialName } from "../components/ClientCredentialName.tsx";
import type { IClientCredentialsTableProps } from "../interfaces/IClientCredentialsTableProps.ts";
import { MutedText } from "../components/MutedText.tsx";
import { RevokeClientCredentialButton } from "../components/RevokeClientCredentialButton.tsx";

/**
 * The columns of a service account's client credentials: name and id,
 * kind, creation, last use, and revoking for whoever may.
 *
 * @param canManage Whether the viewer may revoke.
 * @param onRevoke Asks before revoking a credential.
 * @returns The columns.
 */
export function useClientCredentialColumns(
  canManage: boolean,
  onRevoke: IClientCredentialsTableProps["onRevoke"],
): IDataTableColumn<ServiceAccountCredential>[] {
  const { i18n } = useHost();
  const neverUsed = i18n.t("serviceAccounts.credentials.neverUsed");
  const columns: IDataTableColumn<ServiceAccountCredential>[] = [
    {
      id: "name",
      header: i18n.t("serviceAccounts.credentials.columns.name"),
      cell: (credential) => <ClientCredentialName credential={credential} />,
    },
    {
      id: "kind",
      header: i18n.t("serviceAccounts.credentials.columns.kind"),
      cell: (credential) => (
        <MutedText text={i18n.t(`serviceAccounts.credentials.kinds.${credential.kind ?? "secret"}`)} />
      ),
    },
    {
      id: "createdAt",
      header: i18n.t("serviceAccounts.credentials.columns.created"),
      cell: (credential) => <MutedText text={formatDate(i18n, credential.createdAt, "")} />,
    },
    {
      id: "lastUsedAt",
      header: i18n.t("serviceAccounts.credentials.columns.lastUsed"),
      cell: (credential) => <MutedText text={formatDate(i18n, credential.lastUsedAt, neverUsed)} />,
    },
  ];
  if (!canManage) return columns;
  const revoke = {
    id: "actions",
    header: <span className="sr-only">{i18n.t("common.actions")}</span>,
    align: "end",
    cell: (credential) => <RevokeClientCredentialButton credential={credential} onRevoke={onRevoke} />,
  } satisfies IDataTableColumn<ServiceAccountCredential>;
  return [...columns, revoke];
}
