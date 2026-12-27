import { Trash2 } from "lucide-react";
import type { JSX } from "react";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import { useWriteErrorToast } from "../../../hooks/useWriteErrorToast.ts";
import { useSaveOrganizationLogo } from "../hooks/useSaveOrganizationLogo.ts";
import { useTenancyText } from "../hooks/useTenancyText.ts";

/**
 * Removes the logo after a confirmation.
 *
 * @returns The button.
 */
export function RemoveLogoButton(): JSX.Element {
  const t = useTenancyText();
  const remove = useSaveOrganizationLogo();
  const showError = useWriteErrorToast();
  function handleConfirm(): void {
    remove.mutate(null, { onError: showError });
  }
  return (
    <ConfirmButton
      variant="danger-ghost"
      size="sm"
      title={t("logoRemoveTitle")}
      description={t("logoRemoveDescription")}
      confirm={t("logoRemove")}
      disabled={remove.isPending}
      onConfirm={handleConfirm}
    >
      <Trash2 aria-hidden /> {t("logoRemove")}
    </ConfirmButton>
  );
}
