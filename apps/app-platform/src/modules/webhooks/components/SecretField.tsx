import { CopyButton, Field, Input } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import type { ISecretFieldProps } from "../interfaces/ISecretFieldProps.ts";

/**
 * A signing secret to read and copy, selected when it gets focus.
 *
 * @param props The secret.
 * @returns The field.
 */
export function SecretField({ secret }: ISecretFieldProps): JSX.Element {
  const t = useWebhooksText();
  return (
    <Field label={t.fixed("secretLabel")}>
      <Input
        readOnly
        value={secret}
        inputClassName="font-mono"
        onFocus={(event) => event.currentTarget.select()}
        trailing={
          <CopyButton
            value={secret}
            label={t("secretCopy")}
            copiedLabel={t("secretCopied")}
            failedLabel={t("secretCopyFailed")}
          />
        }
      />
    </Field>
  );
}
