import { CopyButton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useIdentityProvidersText } from "../hooks/useIdentityProvidersText.ts";
import type { IIdentityProviderProps } from "../interfaces/IIdentityProviderProps.ts";

/**
 * The redirect URI to register at the provider, with a way to copy it.
 *
 * @param props The provider.
 * @returns The URI and its copy button.
 */
export function IdentityProviderRedirectUri({ provider }: IIdentityProviderProps): JSX.Element {
  const t = useIdentityProvidersText();
  return (
    <span className="flex items-center gap-2">
      <code className="break-all font-mono text-sm">{provider.redirectUri}</code>
      <CopyButton
        value={provider.redirectUri ?? ""}
        label={t("detailCopy")}
        copiedLabel={t("detailCopied")}
        failedLabel={t("detailCopyFailed")}
      />
    </span>
  );
}
