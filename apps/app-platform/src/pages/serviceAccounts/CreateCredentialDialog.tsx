import { FundusError } from "@fundusstack/core";
import type {
  CreatedServiceAccountCredential,
  NewServiceAccountCredential,
  ServiceAccount,
} from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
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
  Textarea,
  toast,
} from "@fundusstack/ui";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { errorText } from "../../services/errorText.ts";
import { useHost } from "../../providers/HostProvider.tsx";
import { invalidFieldsOf } from "../../services/invalidFieldsOf.ts";

/** A public key as the platform takes it. */
type PublicJwk = NonNullable<NewServiceAccountCredential["publicKey"]>;

/** The members of a JWK that only a private or symmetric key has (RFC 7518 § 6). */
const PRIVATE_MEMBERS = ["d", "p", "q", "dp", "dq", "qi", "oth", "k"];

/** A public RSA or EC key in the JSON `text`, or `undefined` for anything else. */
function publicKeyOf(text: string): PublicJwk | undefined {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return undefined;
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) return undefined;
  const key = value as Record<string, unknown>;
  if (key["kty"] !== "RSA" && key["kty"] !== "EC") return undefined;
  if (PRIVATE_MEMBERS.some((member) => member in key)) return undefined;
  return key as PublicJwk;
}

/**
 * Creates a client secret of a service account and then shows its secret,
 * this once (`meta.secret`): the secret lives only in this dialog's state
 * and is dropped when it closes, so it is never cached or shown again.
 * With `kind` `key` it registers a public key for `private_key_jwt`
 * instead, which has no secret to show.
 */
export function CreateCredentialDialog({
  serviceAccount,
  kind,
  onClose,
  onCloseAutoFocus,
}: {
  serviceAccount: ServiceAccount;
  /** `secret` for a client secret, `key` for a public key. */
  kind: "secret" | "key";
  onClose: () => void;
  /** Where focus goes when the dialog closes. */
  onCloseAutoFocus?: (event: Event) => void;
}) {
  const { i18n } = useHost();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [publicKeyText, setPublicKeyText] = useState("");
  const [publicKeyRefused, setPublicKeyRefused] = useState(false);
  // The secret stays in this component. Issuing is no mutation of the shared query client,
  // whose cache would keep the request and with it the secret after the dialog is gone.
  const [created, setCreated] = useState<CreatedServiceAccountCredential | undefined>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const issue = async () => {
    const publicKey = kind === "key" ? publicKeyOf(publicKeyText) : undefined;
    setPublicKeyRefused(kind === "key" && publicKey === undefined);
    if (kind === "key" && publicKey === undefined) return;
    setPending(true);
    setError(null);
    try {
      const credential = await client.serviceAccounts.credentials
        .create({
          serviceAccountId: serviceAccount.id,
          name: name.trim(),
          kind,
          ...(publicKey === undefined ? {} : { publicKey }),
        })
        .then(valueOrThrow);
      void queryClient.invalidateQueries({
        queryKey: platformQueryKey(scope, "serviceAccounts", "credentials", serviceAccount.id),
      });
      if (kind === "secret") {
        setCreated(credential);
      } else {
        toast(i18n.t("serviceAccounts.credentials.registered", { name: credential.credential.name }), {
          variant: "success",
        });
        onClose();
      }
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
    // A secret being created would be live without anyone having seen it.
    if (pending) return;
    setCreated(undefined);
    onClose();
  };
  const invalid = invalidFieldsOf(error);
  const nameTaken = error instanceof FundusError && error.code === "name_taken";
  // The platform refuses a key it cannot use with `invalid_request`.
  const keyRefused =
    publicKeyRefused ||
    invalid.has("publicKey") ||
    (kind === "key" && error instanceof FundusError && error.code === "invalid_request");
  const otherError = error !== null && invalid.size === 0 && !nameTaken && !keyRefused;
  const submitLabel = i18n.t(
    kind === "secret"
      ? "serviceAccounts.credentials.form.submit"
      : "serviceAccounts.credentials.form.registerSubmit",
  );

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
              void issue();
            }}
          >
            <DialogHeader>
              <DialogTitle>
                {i18n.t(
                  kind === "secret"
                    ? "serviceAccounts.credentials.create"
                    : "serviceAccounts.credentials.registerKey",
                )}
              </DialogTitle>
              <DialogDescription>
                {i18n.t(
                  kind === "secret"
                    ? "serviceAccounts.credentials.intro"
                    : "serviceAccounts.credentials.keyIntro",
                  { name: serviceAccount.name },
                )}
              </DialogDescription>
            </DialogHeader>
            <DialogBody className="flex flex-col gap-4">
              {otherError && (
                <Alert tone="danger" role="alert">
                  {errorText(i18n, error)}
                </Alert>
              )}
              <Field
                label={i18n.t("serviceAccounts.credentials.form.name")}
                description={i18n.t("serviceAccounts.credentials.form.nameDescription")}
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
              {kind === "key" && (
                <Field
                  label={i18n.t("serviceAccounts.credentials.form.publicKey")}
                  description={i18n.t("serviceAccounts.credentials.form.publicKeyDescription")}
                  error={keyRefused ? i18n.t("serviceAccounts.credentials.form.publicKeyInvalid") : undefined}
                  required
                >
                  <Textarea
                    value={publicKeyText}
                    onChange={(event) => {
                      setPublicKeyText(event.target.value);
                      setPublicKeyRefused(false);
                    }}
                    rows={6}
                    spellCheck={false}
                    autoComplete="off"
                    className="font-mono"
                    placeholder='{ "kty": "EC", "crv": "P-256", "x": "…", "y": "…" }'
                    required
                  />
                </Field>
              )}
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="ghost" disabled={pending} onClick={close}>
                {i18n.t("common.cancel")}
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={name.trim() === "" || (kind === "key" && publicKeyText.trim() === "") || pending}
              >
                {submitLabel}
              </Button>
            </DialogFooter>
          </form>
        ) : (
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
                    ref={secretField}
                    value={created.secret ?? ""}
                    className="flex-1"
                    inputClassName="font-mono"
                    onFocus={(event) => event.target.select()}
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
              <Button variant="primary" onClick={close}>
                {i18n.t("serviceAccounts.credentials.done")}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
