import type { ILoginStep } from "@fundusstack/module-sdk/components";
import { useCallback, useRef, useState } from "react";
import type { IPendingSignIn } from "../interfaces/IPendingSignIn.ts";
import type { ISignInFlowContext } from "../interfaces/ISignInFlowContext.ts";
import type { ISignInFlowState } from "../interfaces/ISignInFlowState.ts";
import type { ISignInOffer } from "../interfaces/ISignInOffer.ts";
import type { IUseSignInFlowArgs } from "../interfaces/IUseSignInFlowArgs.ts";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { rememberSignIn } from "../services/rememberSignIn.ts";
import { useAuthText } from "./useAuthText.ts";
import { useDisabledActions } from "./useDisabledActions.ts";
import { useSignInRequests } from "./useSignInRequests.ts";

/**
 * The state of the sign-in flow, and what its steps read and change.
 *
 * @param args The API, the texts' language, the `Retry-After` and what follows the sign-in.
 * @returns The steps' context and the state the screen shows.
 */
export function useSignInFlowContext(
  args: IUseSignInFlowArgs,
): readonly [ISignInFlowContext, ISignInFlowState] {
  const requests = useSignInRequests(args.api);
  const t = useAuthText(args.language);
  const signIn = useRef<IPendingSignIn | undefined>(undefined);
  const [step, setStep] = useState<ILoginStep | undefined>(undefined);
  const [offer, setOffer] = useState<ISignInOffer | undefined>(undefined);
  // The platform names no reason, so neither does the screen.
  const [error, setError] = useState<string | undefined>(
    args.hasSsoFailed === true ? t("signInSsoFailed") : undefined,
  );
  const [isPending, setIsPending] = useState(false);
  const [hasLostRecoveryCodes, setHasLostRecoveryCodes] = useState(false);
  const [isStalled, setIsStalled] = useState(false);
  const { disabledActions, disableFor } = useDisabledActions();
  const remember = useCallback((pendingSignIn: IPendingSignIn | undefined) => {
    signIn.current = pendingSignIn;
    rememberSignIn(pendingSignIn);
  }, []);
  const flow: ISignInFlowContext = {
    requests,
    t,
    formatTime: (time) => formatDateTime(args.language, time.toISOString()),
    retryAfter: args.retryAfter,
    onComplete: args.onComplete,
    returnTo: args.returnTo ?? "/",
    onRedirect: args.onRedirect ?? leaveFor,
    setOffer,
    signIn: () => signIn.current,
    remember,
    setStep,
    setError,
    setIsPending,
    setIsStalled,
    setHasLostRecoveryCodes,
    disableFor,
  };
  return [flow, { offer, step, hasLostRecoveryCodes, isStalled, error, isPending, disabledActions }];
}

/**
 * Leaves the page for an address with a full navigation.
 *
 * @param url The address.
 */
function leaveFor(url: string): void {
  location.assign(url);
}
