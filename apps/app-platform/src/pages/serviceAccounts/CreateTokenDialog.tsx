import { FundusError } from "@fundusstack/core";
import type { CreatedApiToken, ServiceAccount } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import {
  Alert,
  Button,
  CopyButton,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  Input,
} from "@fundusstack/ui";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { expiryOf } from "../../host/expiryOf.ts";
import { isInvalidDate } from "../../host/isInvalidDate.ts";
import { errorText } from "../../api/errorText.ts";
import { useHost } from "../../host/HostContext.tsx";
import { invalidFieldsOf } from "../../host/invalidFieldsOf.ts";

/**
 * Creates an API token of a service account and then shows its secret,
 * this once (`meta.secret`): the secret lives only in this dialog's state
 * and is dropped when it closes, so it is never cached or shown again.
 */
export function CreateTokenDialog({
  serviceAccount,
  onClose,
  onCloseAutoFocus,
}: {
  serviceAccount: ServiceAccount;
  onClose: () => void;
  /** Where focus goes when the dialog closes. */
  onCloseAutoFocus?: (event: Event) => void;
}) {
  const { i18n } = useHost();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [expiresOn, setExpiresOn] = useState("");
  const [badDate, setBadDate] = useState(false);
  // The secret stays in this component. Issuing is no mutation of the shared query client,
  // whose cache would keep the request and with it the secret after the dialog is gone.
  const [created, setCreated] = useState<CreatedApiToken | undefined>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const issue = async () => {
    setPending(true);
    setError(null);
    try {
      setCreated(
        await client.serviceAccounts.tokens.create({
          serviceAccountId: serviceAccount.id,
          name: name.trim(),
          ...expiryOf(expiresOn),
        }),
      );
      void queryClient.invalidateQueries({
        queryKey: platformQueryKey(scope, "serviceAccounts", "tokens", serviceAccount.id),
      });
    } catch (failure) {
      setError(failure);
    } finally {
      setPending(false);
    }
  };
  const secretField = useRef<HTMLInputElement>(null);
  // The submit button is gone once the secret shows; focus moves to the secret.
  useEffect(() => {
    if (created !== undefined) secretField.current?.focus();
  }, [created]);
  const close = () => {
    // A token being issued would be live without anyone having seen its secret.
    if (pending) return;
    setCreated(undefined);
    onClose();
  };
  const invalid = invalidFieldsOf(error);
  const nameTaken = error instanceof FundusError && error.code === "name_taken";
  const otherError = error !== null && invalid.size === 0 && !nameTaken;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent closeLabel={i18n.t("common.close")} onCloseAutoFocus={onCloseAutoFocus}>
        {created === undefined ? (
          <form
            className="contents"
            onSubmit={(event) => {
              event.preventDefault();
              const invalidDate = isInvalidDate(expiresOn);
              setBadDate(invalidDate);
              if (!invalidDate) void issue();
            }}
          >
            <DialogHeader>
              <DialogTitle>{i18n.t("serviceAccounts.tokens.create")}</DialogTitle>
              <DialogDescription>
                {i18n.t("serviceAccounts.tokens.intro", { name: serviceAccount.name })}
              </DialogDescription>
            </DialogHeader>
            <DialogBody className="flex flex-col gap-4">
              {otherError && (
                <Alert tone="danger" role="alert">
                  {errorText(i18n, error)}
                </Alert>
              )}
              <Field
                label={i18n.t("serviceAccounts.tokens.form.name")}
                description={i18n.t("serviceAccounts.tokens.form.nameDescription")}
                error={
                  nameTaken
                    ? i18n.t("errors.name_taken")
                    : invalid.has("name")
                      ? i18n.t("serviceAccounts.form.invalid.name")
                      : undefined
                }
                required
              >
                <Input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={120}
                  autoComplete="off"
                  required
                />
              </Field>
              <Field
                label={i18n.t("serviceAccounts.form.expiresOn")}
                description={i18n.t("serviceAccounts.tokens.form.expiresOnDescription")}
                error={
                  badDate || invalid.has("expiresAt")
                    ? i18n.t("serviceAccounts.form.invalid.expiresAt")
                    : undefined
                }
              >
                <Input type="date" value={expiresOn} onChange={(event) => setExpiresOn(event.target.value)} />
              </Field>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="ghost" disabled={pending} onClick={close}>
                {i18n.t("common.cancel")}
              </Button>
              <Button type="submit" variant="primary" disabled={name.trim() === "" || pending}>
                {i18n.t("serviceAccounts.tokens.form.submit")}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{i18n.t("serviceAccounts.tokens.secretTitle")}</DialogTitle>
              <DialogDescription>
                {i18n.t("serviceAccounts.tokens.secretDescription", { name: created.token.name })}
              </DialogDescription>
            </DialogHeader>
            <DialogBody className="flex flex-col gap-4">
              <Alert tone="warning">{i18n.t("serviceAccounts.tokens.secretWarning")}</Alert>
              <Field label={i18n.t("serviceAccounts.tokens.secret")}>
                <div className="flex items-center gap-2">
                  <Input
                    readOnly
                    ref={secretField}
                    value={created.secret}
                    className="flex-1"
                    inputClassName="font-mono"
                    onFocus={(event) => event.target.select()}
                  />
                  <CopyButton
                    value={created.secret}
                    label={i18n.t("serviceAccounts.tokens.copy")}
                    copiedLabel={i18n.t("serviceAccounts.tokens.copied")}
                    failedLabel={i18n.t("serviceAccounts.tokens.copyFailed")}
                  />
                </div>
              </Field>
            </DialogBody>
            <DialogFooter>
              <Button variant="primary" onClick={close}>
                {i18n.t("serviceAccounts.tokens.done")}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
