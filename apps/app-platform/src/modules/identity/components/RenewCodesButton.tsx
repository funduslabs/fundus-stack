import { toast } from "@fundusstack/module-sdk/components";
import { type JSX, useState } from "react";
import { errorText } from "../../../services/errorText.ts";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import { useRenewRecoveryCodes } from "../hooks/useRenewRecoveryCodes.ts";
import type { IMfaFactorButtonProps } from "../interfaces/IMfaFactorButtonProps.ts";
import { RenewedCodesDialog } from "./RenewedCodesDialog.tsx";

/**
 * Creates new recovery codes for an active authenticator app, after
 * asking, and shows them once; the platform may want a new proof of
 * identity first.
 *
 * @param props See {@link IMfaFactorButtonProps}.
 * @returns The button and the dialog with the new codes.
 */
export function RenewCodesButton({ factor }: IMfaFactorButtonProps): JSX.Element {
  const t = useIdentityText();
  const { i18n } = useHost();
  const renew = useRenewRecoveryCodes();
  const [codes, setCodes] = useState<readonly string[] | undefined>(undefined);
  const { name } = factor;
  function handleConfirm(): void {
    renew.mutate(factor, {
      onSuccess: setCodes,
      onError: (error) => toast(errorText(i18n, error), { variant: "error" }),
    });
  }
  function handleCodesClose(): void {
    setCodes(undefined);
  }
  return (
    <>
      <ConfirmButton
        size="sm"
        variant="ghost"
        disabled={renew.isPending}
        aria-label={t("newCodesFor", { name })}
        title={t("newCodesTitle", { name })}
        description={t("newCodesDescription")}
        confirm={t("newCodesConfirm")}
        onConfirm={handleConfirm}
      >
        {t("newCodes")}
      </ConfirmButton>
      <RenewedCodesDialog codes={codes} onClose={handleCodesClose} />
    </>
  );
}
