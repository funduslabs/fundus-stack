import type { IRowAction } from "@fundusstack/module-sdk/components";
import { useConfirmation } from "../../../hooks/useConfirmation.ts";
import type { IMfaFactor } from "../interfaces/IMfaFactor.ts";
import type { IMfaFactorRowActions } from "../interfaces/IMfaFactorRowActions.ts";
import { isLastFactorLocked } from "../services/isLastFactorLocked.ts";
import { useRemoveFactorAction } from "./useRemoveFactorAction.tsx";
import { useRenewCodesAction } from "./useRenewCodesAction.tsx";

/**
 * The menu of the user's authenticator apps: new recovery codes for a
 * confirmed app, and removing it unless it is the last one of a user who
 * needs one. The question closes at once: the platform may ask for a code next.
 *
 * @param factors The apps.
 * @param isRequired Whether the user must have an app.
 * @returns The menu, the question before an action and the new codes.
 */
export function useMfaFactorRowActions(
  factors: readonly IMfaFactor[],
  isRequired: boolean,
): IMfaFactorRowActions {
  const { confirmation, ask, close } = useConfirmation();
  const { renewActionOf, codes, forgetCodes } = useRenewCodesAction(ask);
  const removeActionOf = useRemoveFactorAction(ask);
  const getRowActions = (factor: IMfaFactor): readonly IRowAction[] => [
    ...(factor.status === "active" ? [renewActionOf(factor)] : []),
    ...(isLastFactorLocked(factor, factors, isRequired) ? [] : [removeActionOf(factor)]),
  ];
  return { getRowActions, confirmation, close, codes, forgetCodes };
}
