import { Field, Textarea } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IPublicKeyFieldProps } from "../interfaces/IPublicKeyFieldProps.ts";

/**
 * The public key to register, as a JSON Web Key.
 *
 * @param props The form and whether the key was refused.
 * @returns The field.
 */
export function PublicKeyField({ issue, isRefused }: IPublicKeyFieldProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <Field
      label={i18n.t("serviceAccounts.credentials.form.publicKey")}
      description={i18n.t("serviceAccounts.credentials.form.publicKeyDescription")}
      error={isRefused ? i18n.t("serviceAccounts.credentials.form.publicKeyInvalid") : undefined}
      required
    >
      <Textarea
        value={issue.publicKeyText}
        onChange={issue.handlePublicKeyChange}
        rows={6}
        spellCheck={false}
        autoComplete="off"
        className="font-mono"
        placeholder='{ "kty": "EC", "crv": "P-256", "x": "…", "y": "…" }'
        required
      />
    </Field>
  );
}
