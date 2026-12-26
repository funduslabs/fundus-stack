import type { IServiceAccountCredential } from "@fundusstack/platform-sdk";
import type { IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDate } from "../../../services/formatDate.ts";
import { ClientCredentialName } from "../components/ClientCredentialName.tsx";
import type { IClientCredentialsTableProps } from "../interfaces/IClientCredentialsTableProps.ts";
import { MutedText } from "../components/MutedText.tsx";
import { RevokeClientCredentialButton } from "../components/RevokeClientCredentialButton.tsx";
import { useDirectoryText } from "./useDirectoryText.ts";
import { CREDENTIAL_KIND_TEXTS } from "../constants/CREDENTIAL_KIND_TEXTS.ts";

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
): IDataTableColumn<IServiceAccountCredential>[] {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const neverUsed = t("serviceAccountsCredentialsNeverUsed");
  const columns: IDataTableColumn<IServiceAccountCredential>[] = [
    {
      id: "name",
      header: t("serviceAccountsCredentialsColumnsName"),
      cell: (credential) => <ClientCredentialName credential={credential} />,
    },
    {
      id: "kind",
      header: t("serviceAccountsCredentialsColumnsKind"),
      cell: (credential) => <MutedText text={t(CREDENTIAL_KIND_TEXTS[credential.kind ?? "secret"])} />,
    },
    {
      id: "createdAt",
      header: t("serviceAccountsCredentialsColumnsCreated"),
      cell: (credential) => <MutedText text={formatDate(i18n, credential.createdAt, "")} />,
    },
    {
      id: "lastUsedAt",
      header: t("serviceAccountsCredentialsColumnsLastUsed"),
      cell: (credential) => <MutedText text={formatDate(i18n, credential.lastUsedAt, neverUsed)} />,
    },
  ];
  if (!canManage) return columns;
  const revoke = {
    id: "actions",
    header: <span className="sr-only">{i18n.t("common.actions")}</span>,
    align: "end",
    cell: (credential) => <RevokeClientCredentialButton credential={credential} onRevoke={onRevoke} />,
  } satisfies IDataTableColumn<IServiceAccountCredential>;
  return [...columns, revoke];
}
