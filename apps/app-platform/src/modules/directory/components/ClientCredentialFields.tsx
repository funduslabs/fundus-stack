import { Alert, DialogBody, Field, Input } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { errorText } from "../../../services/errorText.ts";
import { credentialErrorsOf } from "../services/credentialErrorsOf.ts";
import type { IClientCredentialFormProps } from "../interfaces/IClientCredentialFormProps.ts";
import { PublicKeyField } from "./PublicKeyField.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The fields of a new client credential, with the refusals at them.
 *
 * @param props The kind and the form.
 * @returns The body of the dialog.
 */
export function ClientCredentialFields({ kind, issue }: IClientCredentialFormProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const errors = credentialErrorsOf({
    error: issue.error,
    kind,
    isPublicKeyRefused: issue.isPublicKeyRefused,
  });
  const nameError = errors.isNameTaken ? i18n.fixed("errors.name_taken") : undefined;
  return (
    <DialogBody className="flex flex-col gap-4">
      {errors.isOther && (
        <Alert tone="danger" role="alert">
          {errorText(i18n, issue.error)}
        </Alert>
      )}
      <Field
        label={t.fixed("serviceAccountsCredentialsFormName")}
        description={t.fixed("serviceAccountsCredentialsFormNameDescription")}
        error={
          errors.isNameInvalid && !errors.isNameTaken ? t.fixed("serviceAccountsFormInvalidName") : nameError
        }
        required
      >
        <Input
          value={issue.name}
          onChange={issue.handleNameChange}
          maxLength={120}
          autoComplete="off"
          required
        />
      </Field>
      {kind === "key" && <PublicKeyField issue={issue} isRefused={errors.isKeyRefused} />}
    </DialogBody>
  );
}
