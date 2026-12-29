import { type IRowAction, toast } from "@fundusstack/module-sdk/components";
import { Trash2 } from "lucide-react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IConfirmationState } from "../../../interfaces/IConfirmationState.ts";
import { errorText } from "../../../services/errorText.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import { useIdentityText } from "./useIdentityText.ts";
import { useRemoveMfaFactor } from "./useRemoveMfaFactor.ts";

/**
 * The action that removes an authenticator app, after a question.
 *
 * @param ask Asks a question.
 * @returns The action of an app.
 */
export function useRemoveFactorAction(ask: IConfirmationState["ask"]): (factor: IMfaFactor) => IRowAction {
  const t = useIdentityText();
  const { i18n } = useHost();
  const remove = useRemoveMfaFactor();
  const onError = (error: Error): void => void toast(errorText(i18n, error), { variant: "error" });
  return (factor) => {
    const { name } = factor;
    const onSuccess = (isRemoved: boolean): void => {
      if (isRemoved) toast(t("removed", { name }), { variant: "success" });
    };
    return {
      id: "remove",
      label: t.fixed("remove"),
      icon: <Trash2 aria-hidden="true" />,
      variant: "danger",
      isDisabled: remove.isPending,
      onSelect: () =>
        ask({
          title: t("removeTitle", { name }),
          description: t.fixed("removeDescription"),
          confirm: t.fixed("remove"),
          isDanger: true,
          run: () => remove.mutate(factor, { onSuccess, onError }),
        }),
    };
  };
}
