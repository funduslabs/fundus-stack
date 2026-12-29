import { CopyButton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import type { IManualKeyProps } from "../interfaces/IManualKeyProps.ts";

/**
 * The secret of a new authenticator app, for typing it in instead of scanning the QR code.
 *
 * @param props See {@link IManualKeyProps}.
 * @returns The grouped secret and a button that copies it.
 */
export function ManualKey({ manualKey }: IManualKeyProps): JSX.Element {
  const t = useIdentityText();
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <p className="text-sm text-fg-muted">{t.fixed("manualKey")}</p>
      <div className="flex items-center gap-1">
        <code className="font-mono text-base break-all text-fg">{manualKey}</code>
        <CopyButton value={manualKey.replaceAll(" ", "")} label={t("copyKey")} />
      </div>
    </div>
  );
}
