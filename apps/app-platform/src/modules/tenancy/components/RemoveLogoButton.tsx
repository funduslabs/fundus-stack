import type { JSX } from "react";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import { useWriteErrorToast } from "../../../hooks/useWriteErrorToast.ts";
import { useSaveOrganizationLogo } from "../hooks/useSaveOrganizationLogo.ts";
import { useTenancyText } from "../hooks/useTenancyText.ts";
import type { IRemoveLogoButtonProps } from "../interfaces/IRemoveLogoButtonProps.ts";

/**
 * Removes the logo after a confirmation.
 *
 * @param props What else follows the confirmation.
 * @returns The button.
 */
export function RemoveLogoButton({ onConfirm }: IRemoveLogoButtonProps): JSX.Element {
  const t = useTenancyText();
  const remove = useSaveOrganizationLogo();
  const showError = useWriteErrorToast();
  function handleConfirm(): void {
    onConfirm();
    remove.mutate(null, { onError: showError });
  }
  return (
    <ConfirmButton
      variant="ghost"
      title={t("logoRemoveTitle")}
      description={t("logoRemoveDescription")}
      confirm={t("logoRemove")}
      disabled={remove.isPending}
      onConfirm={handleConfirm}
    >
      {t("logoRemove")}
    </ConfirmButton>
  );
}
