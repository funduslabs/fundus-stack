import { NeverRecord } from "@fundusstack/module-sdk";
import { Dialog, DialogContent } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { ClientCredentialForm } from "./ClientCredentialForm.tsx";
import { ClientSecret } from "./ClientSecret.tsx";
import type { ICreateCredentialDialogProps } from "../interfaces/ICreateCredentialDialogProps.ts";
import { useClientCredentialIssue } from "../hooks/useClientCredentialIssue.ts";

/**
 * Creates a client secret of a service account and then shows its secret,
 * this once (`meta.credential`): the secret lives only in this dialog's state
 * and is dropped when it closes, so it is never cached or shown again.
 * With `kind` `key` it registers a public key for `private_key_jwt`
 * instead, which has no secret to show.
 *
 * @param props The account, the kind, and what happens when the dialog closes.
 * @returns The dialog.
 */
export function CreateCredentialDialog({
  onCloseAutoFocus,
  ...args
}: ICreateCredentialDialogProps): JSX.Element {
  const { i18n } = useHost();
  const issue = useClientCredentialIssue(args);
  function handleOpenChange(open: boolean): void {
    if (!open) issue.handleClose();
  }
  return (
    <NeverRecord>
      <Dialog open onOpenChange={handleOpenChange}>
        <DialogContent closeLabel={i18n.t("common.close")} onCloseAutoFocus={onCloseAutoFocus}>
          {issue.created === undefined ? (
            <ClientCredentialForm serviceAccount={args.serviceAccount} kind={args.kind} issue={issue} />
          ) : (
            <ClientSecret created={issue.created} issue={issue} />
          )}
        </DialogContent>
      </Dialog>
    </NeverRecord>
  );
}
