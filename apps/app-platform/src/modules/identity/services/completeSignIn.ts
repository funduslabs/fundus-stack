import type { IApplySignInOptions } from "../interfaces/IApplySignInOptions.ts";
import type { ISignInDocument } from "../interfaces/ISignInDocument.ts";
import type { ISignInFlowContext } from "../interfaces/ISignInFlowContext.ts";
import { leaveSignIn } from "./leaveSignIn.ts";
import { restartSignIn } from "./restartSignIn.ts";

/**
 * Shows the recovery codes of a completed enrolment, or goes on. A
 * completion this page did not see happen is confirmed with the session
 * first.
 *
 * @param flow The sign-in flow.
 * @param document The completed sign-in.
 * @param options The address of the sign-in, and whether the answer comes from `GET`.
 */
export function completeSignIn(
  flow: ISignInFlowContext,
  document: ISignInDocument,
  options: Required<IApplySignInOptions>,
): void {
  const recoveryCodes = document.meta?.credential;
  if (typeof recoveryCodes === "object" && recoveryCodes.length > 0) {
    // Kept until confirmed: a reload then says the codes are lost instead of going on silently.
    flow.remember({ id: document.data.id, email: options.email, enrolling: true });
    return flow.setStep({ kind: "recovery-codes", recoveryCodes });
  }
  const isEnrolling = flow.signIn()?.enrolling === true;
  flow.setStep(undefined);
  if (options.isRead || isEnrolling) return void confirmSession(flow, isEnrolling);
  return leaveSignIn(flow);
}

/**
 * Goes on after a sign-in completed that this page did not see complete
 * (a reload, or a lost answer with the session cookie): only with a
 * session of the address that signed in, never with another account's.
 *
 * @param flow The sign-in flow.
 * @param hasLostCodes Whether the enrolment's recovery codes were never shown.
 */
async function confirmSession(flow: ISignInFlowContext, hasLostCodes: boolean): Promise<void> {
  const email = flow.signIn()?.email ?? "";
  const own = await flow.requests.sessionEmail();
  if (own === undefined || (email !== "" && own.toLowerCase() !== email.toLowerCase())) {
    return restartSignIn(flow, flow.t("signInAgain"));
  }
  if (hasLostCodes) return flow.setHasLostRecoveryCodes(true);
  return leaveSignIn(flow);
}
