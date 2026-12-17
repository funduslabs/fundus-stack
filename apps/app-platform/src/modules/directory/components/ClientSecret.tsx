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
} from "@fundusstack/ui";
import type { FocusEvent, JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IClientSecretProps } from "../interfaces/IClientSecretProps.ts";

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
  const { i18n } = useHost();
  return (
    <>
      <DialogHeader>
        <DialogTitle>{i18n.t("serviceAccounts.credentials.secretTitle")}</DialogTitle>
        <DialogDescription>
          {i18n.t("serviceAccounts.credentials.secretDescription", { name: created.credential.name })}
        </DialogDescription>
      </DialogHeader>
      <DialogBody className="flex flex-col gap-4">
        <Alert tone="warning">{i18n.t("serviceAccounts.credentials.secretWarning")}</Alert>
        <Field label={i18n.t("serviceAccounts.credentials.secret")}>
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
              label={i18n.t("serviceAccounts.credentials.copy")}
              copiedLabel={i18n.t("serviceAccounts.credentials.copied")}
              failedLabel={i18n.t("serviceAccounts.credentials.copyFailed")}
            />
          </div>
        </Field>
      </DialogBody>
      <DialogFooter>
        <Button variant="primary" onClick={issue.handleClose}>
          {i18n.t("serviceAccounts.credentials.done")}
        </Button>
      </DialogFooter>
    </>
  );
}
