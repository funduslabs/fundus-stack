import { CopyButton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISecretDetailProps } from "../interfaces/ISecretDetailProps.ts";

/**
 * The reference of a secret, which products store instead of its value, with a button to copy it.
 *
 * @param props The secret.
 * @returns The reference.
 */
export function ReferenceText({ detail }: ISecretDetailProps): JSX.Element {
  const t = useSecretsText();
  return (
    <span className="flex items-center gap-1">
      <span className="min-w-0 font-mono break-all">{detail.reference}</span>
      <CopyButton size="sm" value={detail.reference} label={t("detailCopyReference")} />
    </span>
  );
}
