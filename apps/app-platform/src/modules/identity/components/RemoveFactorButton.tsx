import { toast } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { errorText } from "../../../services/errorText.ts";
import { ConfirmButton } from "../../../components/ConfirmButton.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import { useRemoveMfaFactor } from "../hooks/useRemoveMfaFactor.ts";
import type { IMfaFactorButtonProps } from "../interfaces/IMfaFactorButtonProps.ts";

/**
 * Removes an authenticator app with its recovery codes, after asking; the
 * platform may want a new proof of identity first.
 *
 * @param props See {@link IMfaFactorButtonProps}.
 * @returns The button.
 */
export function RemoveFactorButton({ factor }: IMfaFactorButtonProps): JSX.Element {
  const t = useIdentityText();
  const { i18n } = useHost();
  const remove = useRemoveMfaFactor();
  const { name } = factor;
  function handleConfirm(): void {
    remove.mutate(factor, {
      onSuccess: (isRemoved) => isRemoved && toast(t("removed", { name }), { variant: "success" }),
      onError: (error) => toast(errorText(i18n, error), { variant: "error" }),
    });
  }
  return (
    <ConfirmButton
      size="sm"
      variant="danger-ghost"
      tone="danger"
      disabled={remove.isPending}
      aria-label={t("removeFor", { name })}
      title={t("removeTitle", { name })}
      description={t("removeDescription")}
      confirm={t("remove")}
      onConfirm={handleConfirm}
    >
      {t("remove")}
    </ConfirmButton>
  );
}
