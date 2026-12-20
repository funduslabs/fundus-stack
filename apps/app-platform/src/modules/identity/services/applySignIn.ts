import type { IApplySignInOptions } from "../interfaces/IApplySignInOptions.ts";
import type { ISignInDocument } from "../interfaces/ISignInDocument.ts";
import type { ISignInFlowContext } from "../interfaces/ISignInFlowContext.ts";
import { completeSignIn } from "./completeSignIn.ts";
import { restartSignIn } from "./restartSignIn.ts";

/**
 * Shows the step of the sign-in's status, one to one.
 *
 * @param flow The sign-in flow.
 * @param document The sign-in the platform answered.
 * @param options The address entered, and whether the answer comes from `GET`.
 */
export function applySignIn(
  flow: ISignInFlowContext,
  document: ISignInDocument,
  options: IApplySignInOptions = {},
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
      return completeSignIn(flow, document, { email, isRead: options.isRead === true });
    // Single sign-on finishes at the provider; this page never resumes one.
    case "sso_pending":
      return restartSignIn(flow);
    case "failed":
      return restartSignIn(flow, flow.t("signInFailed"));
    case "expired":
      return restartSignIn(flow, flow.t("signInExpired"));
  }
}

/**
 * The address of the sign-in: the one entered, the one in progress, or the one of the answer.
 *
 * @param flow The sign-in flow.
 * @param document The sign-in.
 * @param entered The address the user entered, if this answer is to it.
 * @returns The address.
 */
function addressOf(flow: ISignInFlowContext, document: ISignInDocument, entered: string | undefined): string {
  return entered ?? flow.signIn()?.email ?? document.data.attributes.email ?? "";
}

/**
 * Asks for the code the email sent.
 *
 * @param flow The sign-in flow.
 * @param document The sign-in.
 * @param email The address the code went to.
 */
function showEmailCode(flow: ISignInFlowContext, document: ISignInDocument, email: string): void {
  const { id, attributes } = document.data;
  flow.remember({ id, email });
  flow.setStep({
    kind: "email-code",
    email,
    resendAvailableAt: attributes.resendAvailableAt ?? null,
    attemptsRemaining: attributes.attemptsRemaining,
  });
}

/**
 * Shows the enrolment of an authenticator app; a wrong first code answers
 * without the URI, so the QR code stays until the enrolment ends.
 *
 * @param flow The sign-in flow.
 * @param document The sign-in.
 * @param email The address of the sign-in.
 */
function showEnrollment(flow: ISignInFlowContext, document: ISignInDocument, email: string): void {
  flow.remember({ id: document.data.id, email, enrolling: true });
  const secret = document.meta?.secret;
  flow.setStep((current) => {
    const shown = current?.kind === "mfa-enrollment" ? current.otpauthUri : undefined;
    return { kind: "mfa-enrollment", otpauthUri: typeof secret === "string" ? secret : shown };
  });
}
