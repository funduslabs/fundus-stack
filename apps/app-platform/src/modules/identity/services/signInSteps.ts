import type { SignInDocument } from "./signInApi.ts";
import type { SignInFlowContext } from "../interfaces/signInFlowContext.ts";

/** Starts again with the email address, with a message or without. */
export function restartSignIn(flow: SignInFlowContext, message?: string): void {
  flow.remember(undefined);
  flow.setStep({ kind: "email" });
  flow.setError(message);
}

/** Leaves the sign-in for the return target. */
export function leaveSignIn(flow: SignInFlowContext): void {
  flow.remember(undefined);
  flow.onComplete();
}

/**
 * Shows the step of the sign-in's status; `read` when it comes from `GET`,
 * not from the answer that completed it.
 */
export function applySignIn(
  flow: SignInFlowContext,
  document: SignInDocument,
  options: { readonly email?: string; readonly read?: boolean } = {},
): void {
  const email = addressOf(flow, document, options.email);
  switch (document.data.attributes.status) {
    case "code_sent":
      return showEmailCode(flow, document, email);
    case "mfa_required":
      flow.remember({ id: document.data.id, email });
      return flow.setStep({ kind: "mfa" });
    case "mfa_enrollment_required":
      return showEnrollment(flow, document, email);
    case "completed":
      return completeSignIn(flow, document, { email, read: options.read === true });
    case "failed":
      return restartSignIn(flow, flow.i18n.t("signIn.failed"));
    case "expired":
      return restartSignIn(flow, flow.i18n.t("signIn.expired"));
  }
}

/** The address of the sign-in: the one entered, the one in progress, or the one of the answer. */
function addressOf(flow: SignInFlowContext, document: SignInDocument, entered: string | undefined): string {
  return entered ?? flow.signIn()?.email ?? document.data.attributes.email ?? "";
}

/** Asks for the code the email sent. */
function showEmailCode(flow: SignInFlowContext, document: SignInDocument, email: string): void {
  const { id, attributes } = document.data;
  flow.remember({ id, email });
  flow.setStep({
    kind: "email-code",
    email,
    resendAvailableAt: attributes.resendAvailableAt ?? null,
    attemptsRemaining: attributes.attemptsRemaining,
  });
}

/** Shows the enrolment of an authenticator app; a wrong first code answers without the URI, so the QR code stays. */
function showEnrollment(flow: SignInFlowContext, document: SignInDocument, email: string): void {
  flow.remember({ id: document.data.id, email, enrolling: true });
  const secret = document.meta?.secret;
  flow.setStep((current) => {
    const shown = current?.kind === "mfa-enrollment" ? current.otpauthUri : undefined;
    return { kind: "mfa-enrollment", otpauthUri: typeof secret === "string" ? secret : shown };
  });
}

/** Shows the recovery codes of a completed enrolment, or goes on. */
function completeSignIn(
  flow: SignInFlowContext,
  document: SignInDocument,
  options: { readonly email: string; readonly read: boolean },
): void {
  const recoveryCodes = document.meta?.secret;
  if (typeof recoveryCodes === "object" && recoveryCodes.length > 0) {
    // Kept until confirmed: a reload then says the codes are lost instead of going on silently.
    flow.remember({ id: document.data.id, email: options.email, enrolling: true });
    return flow.setStep({ kind: "recovery-codes", recoveryCodes });
  }
  const enrolling = flow.signIn()?.enrolling === true;
  flow.setStep(undefined);
  if (options.read || enrolling) return void confirmSession(flow, enrolling);
  return leaveSignIn(flow);
}

/**
 * Goes on after a sign-in completed that this page did not see complete
 * (a reload, or a lost answer with the session cookie): only with a
 * session of the address that signed in, never with another account's.
 */
async function confirmSession(flow: SignInFlowContext, lost: boolean): Promise<void> {
  const email = flow.signIn()?.email ?? "";
  const own = await flow.api.sessionEmail();
  if (own === undefined || (email !== "" && own.toLowerCase() !== email.toLowerCase())) {
    return restartSignIn(flow, flow.i18n.t("signIn.signInAgain"));
  }
  if (lost) return flow.setRecoveryCodesLost(true);
  return leaveSignIn(flow);
}
