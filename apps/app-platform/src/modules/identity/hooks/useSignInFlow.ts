import type { ILoginAction, ILoginStep, IMfaSubmission } from "@fundusstack/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import type { IHostI18n } from "../../../interfaces/IHostI18n.ts";
import type { SignInApi, SignInDocument } from "../services/signInApi.ts";
import type { SignInFlowContext } from "../interfaces/signInFlowContext.ts";
import { type PendingSignIn, rememberSignIn } from "../services/signInHistory.ts";
import { resumeSignIn, retrySignIn, runSignInStep, submitEmail } from "../services/signInRecovery.ts";
import { leaveSignIn, restartSignIn } from "../services/signInSteps.ts";
import { useDisabledActions } from "./useDisabledActions.ts";

export interface UseSignInFlowInput {
  readonly api: SignInApi;
  /** Seconds of the last `Retry-After`. */
  readonly retryAfter: () => number | undefined;
  readonly i18n: IHostI18n;
  /** Sign in even with a session (`prompt=login` of the authorization endpoint). */
  readonly forceSignIn?: boolean;
  /** A sign-in that already exists, e.g. from an accepted invitation. */
  readonly initial?: SignInDocument;
  /** The session exists: go to the return target. */
  readonly onComplete: () => void;
}

/** The state of the sign-in flow that the `LoginScreen` shows. */
interface SignInFlowState {
  readonly step: ILoginStep | undefined;
  readonly recoveryCodesLost: boolean;
  readonly stalled: boolean;
  readonly error: string | undefined;
  readonly pending: boolean;
  readonly disabledActions: readonly ILoginAction[];
}

/** What the `LoginScreen` gets; `step` is `undefined` while the flow resumes or completes. */
export interface SignInFlow extends SignInFlowState {
  /**
   * The enrolment completed but its recovery codes cannot be shown again
   * (a reload before they were confirmed, or a lost answer): the user is
   * told so before going on (ADR 0014 §2).
   */
  readonly recoveryCodesLost: boolean;
  /** The state could not be read (no connection); `retry` reads it again. */
  readonly stalled: boolean;
  readonly retry: () => Promise<void>;
  /** Goes on after `recoveryCodesLost`. */
  readonly onContinue: () => void;
  readonly onEmailSubmit: (email: string) => Promise<void>;
  readonly onEmailCodeSubmit: (code: string) => Promise<void>;
  readonly onResendCode: () => Promise<void>;
  readonly onMfaEnroll: (name: string) => Promise<void>;
  readonly onMfaSubmit: (submission: IMfaSubmission) => Promise<void>;
  readonly onRecoveryCodesSaved: () => void;
  readonly onRestart: () => void;
}

/**
 * The host's side of the `LoginScreen` (ADR 0014 §2): calls the platform's
 * `/auth/sign-ins` API and maps its status one to one to the screen's step.
 * The sign-in's id and address are kept in `history.state`, so a reload
 * resumes with `GET /auth/sign-ins/{id}`; the authenticator's URI and the
 * recovery codes are kept in memory only and dropped once confirmed.
 * Without a sign-in in progress and with a session, it completes at once,
 * unless `forceSignIn`.
 */
export function useSignInFlow(input: UseSignInFlowInput): SignInFlow {
  const { flow, state } = useSignInFlowContext(input);
  // Resumes once: an existing sign-in, the one of this page's history, or a session.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void resumeSignIn(flow, input);
  }, [flow, input]);
  const { api } = input;
  return {
    ...state,
    retry: () => retrySignIn(flow),
    onContinue: () => leaveSignIn(flow),
    onEmailSubmit: (email) => submitEmail(flow, email),
    onEmailCodeSubmit: (code) => runSignInStep(flow, "submit", (id) => api.verifyEmailCode(id, code)),
    onResendCode: () => runSignInStep(flow, "resend", (id) => api.resendCode(id)),
    onMfaEnroll: (name) => runSignInStep(flow, "submit", (id) => api.enrollMfa(id, name)),
    onMfaSubmit: (submission) => runSignInStep(flow, "submit", (id) => api.verifyMfa(id, submission)),
    onRecoveryCodesSaved: () => {
      // The codes leave memory before the page does.
      flow.setStep(undefined);
      leaveSignIn(flow);
    },
    onRestart: () => restartSignIn(flow),
  };
}

/** The state of the sign-in flow and what its steps read and change. */
function useSignInFlowContext(input: UseSignInFlowInput): {
  readonly flow: SignInFlowContext;
  readonly state: SignInFlowState;
} {
  const signIn = useRef<PendingSignIn | undefined>(undefined);
  const [step, setStep] = useState<ILoginStep | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);
  const [pending, setPending] = useState(false);
  const [recoveryCodesLost, setRecoveryCodesLost] = useState(false);
  const [stalled, setStalled] = useState(false);
  const { disabledActions, disableFor } = useDisabledActions();
  const remember = useCallback((pendingSignIn: PendingSignIn | undefined) => {
    signIn.current = pendingSignIn;
    rememberSignIn(pendingSignIn);
  }, []);
  const { api, i18n, retryAfter, onComplete } = input;
  const flow: SignInFlowContext = {
    api,
    i18n,
    retryAfter,
    onComplete,
    signIn: () => signIn.current,
    remember,
    setStep,
    setError,
    setPending,
    setStalled,
    setRecoveryCodesLost,
    disableFor,
  };
  return { flow, state: { step, recoveryCodesLost, stalled, error, pending, disabledActions } };
}
