import {
  Alert,
  Button,
  CopyButton,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  Input,
} from "@fundusstack/module-sdk/components";
import type { FocusEvent, JSX } from "react";
import type { IClientSecretProps } from "../interfaces/IClientSecretProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * Selects the secret, to copy it.
 *
 * @param event The focus of the field.
 */
function handleFocus(event: FocusEvent<HTMLInputElement>): void {
  event.target.select();
}

/**
 * The new client secret, this once, to copy before the dialog closes.
 *
 * @param props The created secret and the form.
 * @returns The content of the dialog.
 */
export function ClientSecret({ created, issue }: IClientSecretProps): JSX.Element {
  const t = useDirectoryText();
  return (
    <>
      <DialogHeader>
        <DialogTitle>{t.fixed("serviceAccountsCredentialsSecretTitle")}</DialogTitle>
        <DialogDescription>
          {t("serviceAccountsCredentialsSecretDescription", { name: created.credential.name })}
        </DialogDescription>
      </DialogHeader>
      <DialogBody className="flex flex-col gap-4">
        <Alert tone="warning">{t.fixed("serviceAccountsCredentialsSecretWarning")}</Alert>
        <Field label={t.fixed("serviceAccountsCredentialsSecret")}>
          <div className="flex items-center gap-2">
            <Input
              readOnly
              ref={issue.secretField}
              value={created.secret ?? ""}
              className="flex-1"
              inputClassName="font-mono"
              onFocus={handleFocus}
            />
            <CopyButton
              value={created.secret ?? ""}
              label={t("serviceAccountsCredentialsCopy")}
              copiedLabel={t("serviceAccountsCredentialsCopied")}
              failedLabel={t("serviceAccountsCredentialsCopyFailed")}
            />
          </div>
        </Field>
      </DialogBody>
      <DialogFooter>
        <Button variant="primary" onClick={issue.handleClose}>
          {t.fixed("serviceAccountsCredentialsDone")}
        </Button>
      </DialogFooter>
    </>
  );
}
