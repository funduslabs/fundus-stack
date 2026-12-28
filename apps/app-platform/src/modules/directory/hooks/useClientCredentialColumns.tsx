import type { IServiceAccountCredential } from "@fundusstack/platform-sdk";
import type { IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { formatDate } from "../../../services/formatDate.ts";
import { ClientCredentialName } from "../components/ClientCredentialName.tsx";
import { MutedText } from "../components/MutedText.tsx";
import { useDirectoryText } from "./useDirectoryText.ts";
import { CREDENTIAL_KIND_TEXTS } from "../constants/CREDENTIAL_KIND_TEXTS.ts";

/**
 * The columns of a service account's client credentials: name and id,
 * kind, creation and last use.
 *
 * @returns The columns.
 */
export function useClientCredentialColumns(): IDataTableColumn<IServiceAccountCredential>[] {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const neverUsed = t("serviceAccountsCredentialsNeverUsed");
  return [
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
}
