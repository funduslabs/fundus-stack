import type { JSX } from "react";
import { CopyButton } from "../../components/components/CopyButton.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { IManualKeyProps } from "../interfaces/IManualKeyProps.ts";

/**
 * The secret of a new authenticator, for typing it in instead of scanning the QR code.
 *
 * @param props See {@link IManualKeyProps}.
 * @returns The grouped secret and a button that copies it.
 */
export function ManualKey({ manualKey }: IManualKeyProps): JSX.Element {
  const t = useUiTranslation();
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <p className="text-sm text-fg-muted">{t.fixed("loginScreen.manualKey")}</p>
      <div className="flex items-center gap-1">
        <code className="font-mono text-base break-all text-fg">{manualKey}</code>
        <CopyButton
          value={manualKey.replaceAll(" ", "")}
          label={t("loginScreen.copyKey")}
          copiedLabel={t("loginScreen.copied")}
          failedLabel={t("loginScreen.copyFailed")}
        />
      </div>
    </div>
  );
}
