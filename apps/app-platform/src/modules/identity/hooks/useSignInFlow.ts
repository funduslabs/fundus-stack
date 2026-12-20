import { useEffect, useRef } from "react";
import type { ISignInFlow } from "../interfaces/ISignInFlow.ts";
import type { IUseSignInFlowArgs } from "../interfaces/IUseSignInFlowArgs.ts";
import { leaveSignIn } from "../services/leaveSignIn.ts";
import { loadSignInMethods } from "../services/loadSignInMethods.ts";
import { restartSignIn } from "../services/restartSignIn.ts";
import { resumeSignIn } from "../services/resumeSignIn.ts";
import { rereadSignIn } from "../services/rereadSignIn.ts";
import { runPending } from "../services/runPending.ts";
import { runSignInStep } from "../services/runSignInStep.ts";
import { startSso } from "../services/startSso.ts";
import { submitEmail } from "../services/submitEmail.ts";
import { useSignInFlowContext } from "./useSignInFlowContext.ts";

/**
 * The host's side of the `LoginScreen`: offers the sign-in methods of the
 * address, sends the browser to an identity provider, and calls the platform's
 * `/auth/sign-ins` API and maps its status one to one to the screen's step.
 * The sign-in's id and address are kept in `history.state`, so a reload
 * resumes with `GET /auth/sign-ins/{id}`; the authenticator's URI and the
 * recovery codes are kept in memory only and dropped once confirmed.
 * Without a sign-in in progress and with a session, it completes at once,
 * unless `shouldForceSignIn`.
 *
 * @param args The API, the texts' language, the `Retry-After` and what follows the sign-in.
 * @returns What the screen shows and what its `LoginScreen` calls.
 */
export function useSignInFlow(args: IUseSignInFlowArgs): ISignInFlow {
  const [flow, state] = useSignInFlowContext(args);
  // Resumes once: an existing sign-in, the one of this page's history, or a session.
  const isStarted = useRef(false);
  useEffect(() => {
    if (isStarted.current) return;
    isStarted.current = true;
    void resumeSignIn(flow, args);
    void loadSignInMethods(flow);
  }, [flow, args]);
  const { requests } = flow;
  return {
    ...state,
    handleRetry: () => runPending(flow, () => rereadSignIn(flow)),
    handleContinue: () => leaveSignIn(flow),
    handleSsoSignIn: (method) => startSso(flow, method.id),
    handleEmailSubmit: (email) => submitEmail(flow, email),
    handleEmailCodeSubmit: (code) =>
      runSignInStep(flow, "submit", (id) => requests.verifyEmailCode(id, code)),
    handleResendCode: () => runSignInStep(flow, "resend", (id) => requests.resendCode(id)),
    handleMfaEnroll: (name) => runSignInStep(flow, "submit", (id) => requests.enrollMfa(id, name)),
    handleMfaSubmit: (submission) =>
      runSignInStep(flow, "submit", (id) => requests.verifyMfa(id, submission)),
    handleRecoveryCodesSaved: () => {
      // The codes leave memory before the page does.
      flow.setStep(undefined);
      leaveSignIn(flow);
    },
    handleRestart: () => restartSignIn(flow),
  };
}
