import { FundusError } from "@fundusstack/core";
import type { ILoginAction } from "@fundusstack/ui";
import type { SignInDocument } from "./signInApi.ts";
import type { SignInFlowContext } from "../interfaces/signInFlowContext.ts";
import { isRecord, savedSignIn } from "./signInHistory.ts";
import { applySignIn, restartSignIn } from "./signInSteps.ts";

/** How long an action stays off after a `429` without `Retry-After`. */
export const DEFAULT_RETRY_AFTER_SECONDS = 30;

/**
 * Reads the sign-in again after an answer that says it moved on. A gone
 * sign-in (`404`) starts again; without a connection it is kept, so the
 * user can try again.
 */
export async function rereadSignIn(flow: SignInFlowContext): Promise<void> {
  const current = flow.signIn();
  if (current === undefined) return restartSignIn(flow);
  try {
    applySignIn(flow, await flow.api.read(current.id), { read: true });
    flow.setStalled(false);
  } catch (failure) {
    stallSignIn(flow, failure);
  }
}

/** Keeps the sign-in whose state could not be read, so the user can try again. */
function stallSignIn(flow: SignInFlowContext, failure: unknown): void {
  if (failure instanceof FundusError && failure.status === 404) {
    return restartSignIn(flow, flow.i18n.t("signIn.gone"));
  }
  const limited = failure instanceof FundusError && failure.status === 429;
  if (limited) flow.disableFor("submit", flow.retryAfter() ?? DEFAULT_RETRY_AFTER_SECONDS);
  flow.setError(flow.i18n.t(limited ? "signIn.rateLimited" : "signIn.unavailable"));
  flow.setStalled(true);
}

/** Handles a failed call by operation and error code (ADR 0014 §2). */
async function recoverSignIn(flow: SignInFlowContext, failure: unknown, action: ILoginAction): Promise<void> {
  if (!(failure instanceof FundusError)) return flow.setError(flow.i18n.t("signIn.unavailable"));
  if (failure.status === 429) {
    flow.disableFor(action, flow.retryAfter() ?? DEFAULT_RETRY_AFTER_SECONDS);
    return flow.setError(flow.i18n.t("signIn.rateLimited"));
  }
  // The host's own retry went wrong: the attempt does not count.
  if (failure.code === "idempotency_key_reused" || failure.code === "idempotency_key_in_use") {
    return rereadSignIn(flow);
  }
  return recoverRefusal(flow, failure);
}

/** Handles a call the platform refused. */
async function recoverRefusal(flow: SignInFlowContext, failure: FundusError): Promise<void> {
  if (failure.status === 404 && flow.signIn() !== undefined) {
    return restartSignIn(flow, flow.i18n.t("signIn.gone"));
  }
  if (failure.status === 422 && pointsToCode(failure)) {
    flow.setError(flow.i18n.t("signIn.wrongCode"));
    return rereadSignIn(flow);
  }
  if (failure.status === 409) return rereadSignIn(flow);
  if (failure.status === 400 || failure.status === 422) return flow.setError(flow.i18n.t("signIn.invalid"));
  return flow.setError(flow.i18n.t("signIn.unavailable"));
}

/** Whether a `422` is about the entered code (a wrong code), not about the request. */
function pointsToCode(error: FundusError): boolean {
  const errors = error.details?.["errors"];
  if (!Array.isArray(errors)) return false;
  return errors.some((entry: unknown) => {
    const source = isRecord(entry) ? entry["source"] : undefined;
    const pointer = isRecord(source) ? source["pointer"] : undefined;
    return typeof pointer === "string" && /\/(code|recoveryCode)$/u.test(pointer);
  });
}

/** Runs an operation on the sign-in in progress and shows its answer. */
export async function runSignInStep(
  flow: SignInFlowContext,
  action: ILoginAction,
  operation: (id: string) => Promise<SignInDocument>,
): Promise<void> {
  const current = flow.signIn();
  if (current === undefined) return restartSignIn(flow, flow.i18n.t("signIn.gone"));
  return runPending(flow, async () => {
    try {
      applySignIn(flow, await operation(current.id));
    } catch (failure) {
      await recoverSignIn(flow, failure, action);
    }
  });
}

/** Starts a sign-in with an email address. */
export async function submitEmail(flow: SignInFlowContext, email: string): Promise<void> {
  return runPending(flow, async () => {
    try {
      applySignIn(flow, await flow.api.start(email), { email });
    } catch (failure) {
      await recoverSignIn(flow, failure, "submit");
    }
  });
}

/** Reads the sign-in again after its state could not be read. */
export async function retrySignIn(flow: SignInFlowContext): Promise<void> {
  return runPending(flow, () => rereadSignIn(flow));
}

/** Runs work while the screen shows it is pending, without the last error. */
async function runPending(flow: SignInFlowContext, work: () => Promise<void>): Promise<void> {
  flow.setPending(true);
  flow.setError(undefined);
  try {
    await work();
  } finally {
    flow.setPending(false);
  }
}

/** Resumes once: an existing sign-in, the one of this page's history, or a session. */
export async function resumeSignIn(
  flow: SignInFlowContext,
  options: { readonly initial?: SignInDocument; readonly forceSignIn?: boolean },
): Promise<void> {
  if (options.initial !== undefined) return applySignIn(flow, options.initial);
  const saved = savedSignIn();
  if (saved !== undefined) {
    flow.remember(saved);
    return rereadSignIn(flow);
  }
  if (options.forceSignIn !== true && (await flow.api.hasSession())) return flow.onComplete();
  return flow.setStep({ kind: "email" });
}
