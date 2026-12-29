import { CopyButton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISecretValueTextProps } from "../interfaces/ISecretValueTextProps.ts";

/**
 * The value of a secret with a button to copy it, or a mask that does not
 * even tell its length.
 *
 * @param props The value, if it is shown.
 * @returns The text.
 */
export function SecretValueText({ value }: ISecretValueTextProps): JSX.Element {
  const t = useSecretsText();
  return (
    <div className="flex items-start gap-2 rounded-md bg-surface-sunken px-4 py-3">
      {value === undefined ? (
        <span className="font-mono text-fg-muted">
          <span aria-hidden="true">{"•".repeat(16)}</span>
          <span className="sr-only">{t.fixed("valueHidden")}</span>
        </span>
      ) : (
        <>
          <pre className="min-w-0 flex-1 font-mono text-sm break-all whitespace-pre-wrap">{value}</pre>
          <CopyButton size="sm" value={value} label={t("valueCopy")} />
        </>
      )}
    </div>
  );
}
