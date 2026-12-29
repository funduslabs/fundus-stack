import {
  Button,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { ClientCredentialFields } from "./ClientCredentialFields.tsx";
import type { IClientCredentialFormProps } from "../interfaces/IClientCredentialFormProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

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
  const t = useDirectoryText();
  const isSecret = kind === "secret";
  const isIncomplete = issue.name.trim() === "" || (kind === "key" && issue.publicKeyText.trim() === "");
  return (
    <form className="contents" onSubmit={issue.handleSubmit}>
      <DialogHeader>
        <DialogTitle>
          {t.fixed(isSecret ? "serviceAccountsCredentialsCreate" : "serviceAccountsCredentialsRegisterKey")}
        </DialogTitle>
        <DialogDescription>
          {t(isSecret ? "serviceAccountsCredentialsIntro" : "serviceAccountsCredentialsKeyIntro", {
            name: serviceAccount.name,
          })}
        </DialogDescription>
      </DialogHeader>
      <ClientCredentialFields serviceAccount={serviceAccount} kind={kind} issue={issue} />
      <DialogFooter>
        <Button type="button" variant="ghost" disabled={issue.isPending} onClick={issue.handleClose}>
          {i18n.fixed("common.cancel")}
        </Button>
        <Button type="submit" variant="primary" disabled={isIncomplete || issue.isPending}>
          {t.fixed(
            isSecret
              ? "serviceAccountsCredentialsFormSubmit"
              : "serviceAccountsCredentialsFormRegisterSubmit",
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}
