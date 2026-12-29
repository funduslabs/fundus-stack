import { type IRowAction, toast } from "@fundusstack/module-sdk/components";
import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IConfirmationState } from "../../../interfaces/IConfirmationState.ts";
import { errorText } from "../../../services/errorText.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import type { IRenewCodesAction } from "../interfaces/IRenewCodesAction.ts";
import { useIdentityText } from "./useIdentityText.ts";
import { useRenewRecoveryCodes } from "./useRenewRecoveryCodes.ts";

/**
 * The action that gives an authenticator app new recovery codes, after a question.
 *
 * @param ask Asks a question.
 * @returns The action of an app, and the new codes until the user is done with them.
 */
export function useRenewCodesAction(ask: IConfirmationState["ask"]): IRenewCodesAction {
  const t = useIdentityText();
  const { i18n } = useHost();
  const [codes, setCodes] = useState<readonly string[]>();
  const renew = useRenewRecoveryCodes();
  const onError = (error: Error): void => void toast(errorText(i18n, error), { variant: "error" });
  function renewActionOf(factor: IMfaFactor): IRowAction {
    const run = (): void => renew.mutate(factor, { onSuccess: setCodes, onError });
    return {
      id: "renew",
      label: t.fixed("newCodes"),
      icon: <RefreshCw aria-hidden="true" />,
      isDisabled: renew.isPending,
      onSelect: () =>
        ask({
          title: t("newCodesTitle", { name: factor.name }),
          description: t.fixed("newCodesDescription"),
          confirm: t.fixed("newCodesConfirm"),
          run,
        }),
    };
  }
  return { renewActionOf, codes, forgetCodes: () => setCodes(undefined) };
}
