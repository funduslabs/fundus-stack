import { CopyButton, Field, Input } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ISecretFieldProps } from "../interfaces/ISecretFieldProps.ts";

/**
 * A signing secret to read and copy, selected when it gets focus.
 *
 * @param props The secret.
 * @returns The field.
 */
export function SecretField({ secret }: ISecretFieldProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <Field label={i18n.t("webhooks.secret.label")}>
      <Input
        readOnly
        value={secret}
        inputClassName="font-mono"
        onFocus={(event) => event.currentTarget.select()}
        trailing={
          <CopyButton
            value={secret}
            label={i18n.t("webhooks.secret.copy")}
            copiedLabel={i18n.t("webhooks.secret.copied")}
            failedLabel={i18n.t("webhooks.secret.copyFailed")}
          />
        }
      />
    </Field>
  );
}
