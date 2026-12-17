import { FundusError } from "@fundusstack/core";
import type { ILoginAction, ILoginStep, IMfaSubmission } from "@fundusstack/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import type { HostI18n } from "../services/createHostI18n.ts";
import type { SignInApi, SignInDocument } from "./signInApi.ts";

/** Key of the sign-in in progress in `history.state`, so a reload resumes it. */
const HISTORY_KEY = "fundusSignIn";

/** How long an action stays off after a `429` without `Retry-After`. */
const DEFAULT_RETRY_AFTER_SECONDS = 30;

/**
 * The sign-in in progress: its id, the address the code went to, and
 * whether it enrols an authenticator app, whose recovery codes are shown
 * only in the answer that completes it.
 */
interface PendingSignIn {
  readonly id: string;
  readonly email: string;
  readonly enrolling?: boolean;
}

export interface UseSignInFlowInput {
  readonly api: SignInApi;
  /** Seconds of the last `Retry-After`. */
  readonly retryAfter: () => number | undefined;
  readonly i18n: HostI18n;
  /** Sign in even with a session (`prompt=login` of the authorization endpoint). */
  readonly forceSignIn?: boolean;
  /** A sign-in that already exists, e.g. from an accepted invitation. */
  readonly initial?: SignInDocument;
  /** The session exists: go to the return target. */
  readonly onComplete: () => void;
}

/** What the `LoginScreen` gets; `step` is `undefined` while the flow resumes or completes. */
export interface SignInFlow {
  readonly step: ILoginStep | undefined;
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
  readonly error: string | undefined;
  readonly pending: boolean;
  readonly disabledActions: readonly ILoginAction[];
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
  const { api, retryAfter, i18n, onComplete } = input;
  const signIn = useRef<PendingSignIn | undefined>(undefined);
  const [step, setStep] = useState<ILoginStep | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);
  const [pending, setPending] = useState(false);
  const [disabledActions, setDisabledActions] = useState<readonly ILoginAction[]>([]);
  const [recoveryCodesLost, setRecoveryCodesLost] = useState(false);
  const [stalled, setStalled] = useState(false);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  const remember = useCallback((pendingSignIn: PendingSignIn | undefined) => {
    signIn.current = pendingSignIn;
    const { [HISTORY_KEY]: _dropped, ...state } = historyState();
    history.replaceState(
      pendingSignIn === undefined ? state : { ...state, [HISTORY_KEY]: pendingSignIn },
      "",
    );
  }, []);

  const restart = useCallback(
    (message?: string) => {
      remember(undefined);
      setStep({ kind: "email" });
      setError(message);
    },
    [remember],
  );

  const disableFor = useCallback((action: ILoginAction, seconds: number) => {
    setDisabledActions((actions) => (actions.includes(action) ? actions : [...actions, action]));
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      setDisabledActions((actions) => actions.filter((other) => other !== action));
    }, seconds * 1000);
    timers.current.add(timer);
  }, []);

  /**
   * Goes on after a sign-in completed that this page did not see complete
   * (a reload, or a lost answer with the session cookie): only with a
   * session of the address that signed in, never with another account's.
   */
  const confirmSession = useCallback(
    async (lost: boolean) => {
      const email = signIn.current?.email ?? "";
      const own = await api.sessionEmail();
      if (own === undefined || (email !== "" && own.toLowerCase() !== email.toLowerCase())) {
        return restart(i18n.t("signIn.signInAgain"));
      }
      if (lost) return setRecoveryCodesLost(true);
      remember(undefined);
      onComplete();
    },
    [api, i18n, onComplete, remember, restart],
  );

  /** Shows the step of the sign-in's status; `read` when it comes from `GET`, not from the answer that completed it. */
  const apply = useCallback(
    (document: SignInDocument, email?: string, read = false) => {
      const { id, attributes } = document.data;
      const address = email ?? signIn.current?.email ?? attributes.email ?? "";
      switch (attributes.status) {
        case "code_sent":
          remember({ id, email: address });
          setStep({
            kind: "email-code",
            email: address,
            resendAvailableAt: attributes.resendAvailableAt ?? null,
            attemptsRemaining: attributes.attemptsRemaining,
          });
          return;
        case "mfa_required":
          remember({ id, email: address });
          setStep({ kind: "mfa" });
          return;
        case "mfa_enrollment_required": {
          remember({ id, email: address, enrolling: true });
          const secret = document.meta?.secret;
          // A wrong first code answers without the URI; the QR code stays until the enrolment ends.
          setStep((current) => {
            const shown = current?.kind === "mfa-enrollment" ? current.otpauthUri : undefined;
            return { kind: "mfa-enrollment", otpauthUri: typeof secret === "string" ? secret : shown };
          });
          return;
        }
        case "completed": {
          const recoveryCodes = document.meta?.secret;
          if (typeof recoveryCodes === "object" && recoveryCodes.length > 0) {
            // Kept until confirmed: a reload then says the codes are lost instead of going on silently.
            remember({ id, email: address, enrolling: true });
            setStep({ kind: "recovery-codes", recoveryCodes });
          } else if (read || signIn.current?.enrolling === true) {
            setStep(undefined);
            void confirmSession(signIn.current?.enrolling === true);
          } else {
            remember(undefined);
            setStep(undefined);
            onComplete();
          }
          return;
        }
        case "failed":
          restart(i18n.t("signIn.failed"));
          return;
        case "expired":
          restart(i18n.t("signIn.expired"));
          return;
      }
    },
    [confirmSession, i18n, onComplete, remember, restart],
  );

  /**
   * Reads the sign-in again after an answer that says it moved on. A gone
   * sign-in (`404`) starts again; without a connection it is kept, so the
   * user can try again.
   */
  const reread = useCallback(async () => {
    const current = signIn.current;
    if (current === undefined) return restart();
    try {
      apply(await api.read(current.id), undefined, true);
      setStalled(false);
    } catch (failure) {
      if (failure instanceof FundusError && failure.status === 404) return restart(i18n.t("signIn.gone"));
      const limited = failure instanceof FundusError && failure.status === 429;
      if (limited) disableFor("submit", retryAfter() ?? DEFAULT_RETRY_AFTER_SECONDS);
      setError(i18n.t(limited ? "signIn.rateLimited" : "signIn.unavailable"));
      setStalled(true);
    }
  }, [api, apply, disableFor, i18n, restart, retryAfter]);

  /** Handles a failed call by operation and error code (ADR 0014 §2). */
  const recover = useCallback(
    async (failure: unknown, action: ILoginAction) => {
      if (!(failure instanceof FundusError)) return setError(i18n.t("signIn.unavailable"));
      if (failure.status === 429) {
        disableFor(action, retryAfter() ?? DEFAULT_RETRY_AFTER_SECONDS);
        return setError(i18n.t("signIn.rateLimited"));
      }
      // The host's own retry went wrong: the attempt does not count.
      if (failure.code === "idempotency_key_reused" || failure.code === "idempotency_key_in_use") {
        return reread();
      }
      if (failure.status === 404 && signIn.current !== undefined) return restart(i18n.t("signIn.gone"));
      if (failure.status === 422 && pointsToCode(failure)) {
        setError(i18n.t("signIn.wrongCode"));
        return reread();
      }
      if (failure.status === 409) return reread();
      if (failure.status === 400 || failure.status === 422) return setError(i18n.t("signIn.invalid"));
      return setError(i18n.t("signIn.unavailable"));
    },
    [disableFor, i18n, reread, restart, retryAfter],
  );

  const run = useCallback(
    async (action: ILoginAction, operation: (id: string) => Promise<SignInDocument>) => {
      const current = signIn.current;
      if (current === undefined) return restart(i18n.t("signIn.gone"));
      setPending(true);
      setError(undefined);
      try {
        apply(await operation(current.id));
      } catch (failure) {
        await recover(failure, action);
      } finally {
        setPending(false);
      }
    },
    [apply, i18n, recover, restart],
  );

  // Resumes once: an existing sign-in, the one of this page's history, or a session.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      if (input.initial !== undefined) return apply(input.initial);
      const saved = savedSignIn();
      if (saved !== undefined) {
        signIn.current = saved;
        return reread();
      }
      if (input.forceSignIn !== true && (await api.hasSession())) return onComplete();
      setStep({ kind: "email" });
    })();
  }, [api, apply, input.forceSignIn, input.initial, onComplete, reread]);

  useEffect(() => {
    const pendingTimers = timers.current;
    return () => {
      for (const timer of pendingTimers) clearTimeout(timer);
    };
  }, []);

  return {
    step,
    recoveryCodesLost,
    stalled,
    retry: async () => {
      setPending(true);
      setError(undefined);
      await reread();
      setPending(false);
    },
    onContinue: () => {
      remember(undefined);
      onComplete();
    },
    error,
    pending,
    disabledActions,
    onEmailSubmit: async (email) => {
      setPending(true);
      setError(undefined);
      try {
        apply(await api.start(email), email);
      } catch (failure) {
        await recover(failure, "submit");
      } finally {
        setPending(false);
      }
    },
    onEmailCodeSubmit: (code) => run("submit", (id) => api.verifyEmailCode(id, code)),
    onResendCode: () => run("resend", (id) => api.resendCode(id)),
    onMfaEnroll: (name) => run("submit", (id) => api.enrollMfa(id, name)),
    onMfaSubmit: (submission) => run("submit", (id) => api.verifyMfa(id, submission)),
    onRecoveryCodesSaved: () => {
      // The codes leave memory before the page does.
      remember(undefined);
      setStep(undefined);
      onComplete();
    },
    onRestart: () => restart(),
  };
}

/** Whether a `422` is about the entered code (a wrong code), not about the request. */
function pointsToCode(error: FundusError): boolean {
  const errors = (error.details?.["errors"] ?? []) as readonly { source?: { pointer?: unknown } }[];
  return errors.some((entry) => {
    const pointer = entry.source?.pointer;
    return typeof pointer === "string" && /\/(code|recoveryCode)$/u.test(pointer);
  });
}

function historyState(): Record<string, unknown> {
  const state: unknown = history.state;
  return typeof state === "object" && state !== null ? (state as Record<string, unknown>) : {};
}

/** Whether this history entry has a sign-in in progress, which a reload resumes. */
export function hasSavedSignIn(): boolean {
  return savedSignIn() !== undefined;
}

/** The sign-in this history entry started, if any. */
function savedSignIn(): PendingSignIn | undefined {
  const saved = historyState()[HISTORY_KEY];
  if (typeof saved !== "object" || saved === null) return undefined;
  const { id, email, enrolling } = saved as Record<string, unknown>;
  if (typeof id !== "string" || typeof email !== "string") return undefined;
  return enrolling === true ? { id, email, enrolling } : { id, email };
}
