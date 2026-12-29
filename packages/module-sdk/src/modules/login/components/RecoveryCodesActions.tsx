import { Download } from "lucide-react";
import type { JSX } from "react";
import { Button } from "../../components/components/Button.tsx";
import { CopyButton } from "../../components/components/CopyButton.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { IRecoveryCodesActionsProps } from "../interfaces/IRecoveryCodesActionsProps.ts";
import { downloadText } from "../services/downloadText.ts";

/**
 * Downloads or copies the recovery codes.
 *
 * @param props See {@link IRecoveryCodesActionsProps}.
 * @returns The two buttons.
 */
export function RecoveryCodesActions({ text, isPending }: IRecoveryCodesActionsProps): JSX.Element {
  const t = useUiTranslation();
  function handleDownloadClick(): void {
    downloadText(text, t("loginScreen.recoveryCodesFileName"));
  }
  return (
    <div className="flex items-center justify-center gap-2">
      <Button size="sm" onClick={handleDownloadClick} disabled={isPending}>
        <Download aria-hidden="true" />
        {t.fixed("loginScreen.downloadRecoveryCodes")}
      </Button>
      <CopyButton
        value={text}
        label={t("loginScreen.copyRecoveryCodes")}
        copiedLabel={t("loginScreen.copied")}
        failedLabel={t("loginScreen.copyFailed")}
        disabled={isPending}
      />
    </div>
  );
}
