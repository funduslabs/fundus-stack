import { PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { ClientCredentialButtons } from "./ClientCredentialButtons.tsx";
import { ClientCredentialsTable } from "./ClientCredentialsTable.tsx";
import { CreateCredentialDialog } from "./CreateCredentialDialog.tsx";
import type { IServiceAccountCredentialsProps } from "../interfaces/IServiceAccountCredentialsProps.ts";
import { RevokeClientCredentialDialog } from "./RevokeClientCredentialDialog.tsx";
import { useClientCredentialDialogs } from "../hooks/useClientCredentialDialogs.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The client credentials of a service account that are not revoked, never
 * a secret's value: create a client secret (shown once), register a public
 * key for `private_key_jwt`, and revoke either.
 *
 * @param props The account and whether the viewer may change its credentials.
 * @returns The section.
 */
export function ServiceAccountCredentials({
  serviceAccount,
  canManage,
}: IServiceAccountCredentialsProps): JSX.Element {
  const t = useDirectoryText();
  const dialogs = useClientCredentialDialogs(serviceAccount);
  return (
    <PageSection
      title={t.fixed("serviceAccountsCredentialsTitle")}
      description={t.fixed("serviceAccountsCredentialsDescription")}
      actions={
        canManage && (
          <ClientCredentialButtons createButton={dialogs.createButton} onCreate={dialogs.handleCreate} />
        )
      }
    >
      <ClientCredentialsTable
        serviceAccount={serviceAccount}
        canManage={canManage}
        onRevoke={dialogs.handleRevoke}
      />
      {dialogs.creating !== null && (
        <CreateCredentialDialog
          serviceAccount={serviceAccount}
          kind={dialogs.creating}
          onClose={dialogs.handleCreateClose}
          onCloseAutoFocus={dialogs.returnFocus.onCloseAutoFocus}
        />
      )}
      <RevokeClientCredentialDialog dialogs={dialogs} />
    </PageSection>
  );
}
