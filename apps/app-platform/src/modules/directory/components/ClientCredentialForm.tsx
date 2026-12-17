import { Button, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { ClientCredentialFields } from "./ClientCredentialFields.tsx";
import type { IClientCredentialFormProps } from "../interfaces/IClientCredentialFormProps.ts";

/**
 * The name of a new client secret, or the name and public key of a key to register.
 *
 * @param props The account, the kind and the form.
 * @returns The form.
 */
export function ClientCredentialForm({
  serviceAccount,
  kind,
  issue,
}: IClientCredentialFormProps): JSX.Element {
  const { i18n } = useHost();
  const isSecret = kind === "secret";
  const isIncomplete = issue.name.trim() === "" || (kind === "key" && issue.publicKeyText.trim() === "");
  return (
    <form className="contents" onSubmit={issue.handleSubmit}>
      <DialogHeader>
        <DialogTitle>
          {i18n.t(
            isSecret ? "serviceAccounts.credentials.create" : "serviceAccounts.credentials.registerKey",
          )}
        </DialogTitle>
        <DialogDescription>
          {i18n.t(isSecret ? "serviceAccounts.credentials.intro" : "serviceAccounts.credentials.keyIntro", {
            name: serviceAccount.name,
          })}
        </DialogDescription>
      </DialogHeader>
      <ClientCredentialFields serviceAccount={serviceAccount} kind={kind} issue={issue} />
      <DialogFooter>
        <Button type="button" variant="ghost" disabled={issue.isPending} onClick={issue.handleClose}>
          {i18n.t("common.cancel")}
        </Button>
        <Button type="submit" variant="primary" disabled={isIncomplete || issue.isPending}>
          {i18n.t(
            isSecret
              ? "serviceAccounts.credentials.form.submit"
              : "serviceAccounts.credentials.form.registerSubmit",
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}
