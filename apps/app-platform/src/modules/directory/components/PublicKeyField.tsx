import { Field, Textarea } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IPublicKeyFieldProps } from "../interfaces/IPublicKeyFieldProps.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The public key to register, as a JSON Web Key.
 *
 * @param props The form and whether the key was refused.
 * @returns The field.
 */
export function PublicKeyField({ issue, isRefused }: IPublicKeyFieldProps): JSX.Element {
  const t = useDirectoryText();
  return (
    <Field
      label={t.fixed("serviceAccountsCredentialsFormPublicKey")}
      description={t.fixed("serviceAccountsCredentialsFormPublicKeyDescription")}
      error={isRefused ? t.fixed("serviceAccountsCredentialsFormPublicKeyInvalid") : undefined}
      required
    >
      <Textarea
        value={issue.publicKeyText}
        onChange={issue.handlePublicKeyChange}
        rows={6}
        spellCheck={false}
        autoComplete="off"
        className="font-mono"
        placeholder={t("serviceAccountsCredentialsFormPublicKeyPlaceholder")}
        required
      />
    </Field>
  );
}
