import type { IServiceAccountCredential } from "@fundusstack/platform-sdk";
import type { IDataTableProps } from "@fundusstack/module-sdk/components";
import { Ban } from "lucide-react";
import type { IClientCredentialsTableProps } from "../interfaces/IClientCredentialsTableProps.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * The menu of a service account's client credentials: it asks before revoking one.
 *
 * @param canManage Whether the viewer may revoke.
 * @param onRevoke Asks before revoking a credential.
 * @returns The function that lists the actions of a credential, or `undefined` without a menu.
 */
export function useClientCredentialRowActions(
  canManage: boolean,
  onRevoke: IClientCredentialsTableProps["onRevoke"],
): IDataTableProps<IServiceAccountCredential>["getRowActions"] {
  const t = useDirectoryText();
  if (!canManage) return undefined;
  return (credential) => [
    {
      id: "revoke",
      label: t.fixed("serviceAccountsCredentialsRevoke"),
      icon: <Ban aria-hidden="true" />,
      variant: "danger",
      onSelect: () => onRevoke(credential),
    },
  ];
}
