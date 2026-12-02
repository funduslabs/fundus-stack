import { Alert, AuthLayout, Button, LoginScreen, loginScreenLabels, Spinner } from "@funduslabs/ui";
import type { AuthMethod } from "@funduslabs/auth";
import type { SignInApi, SignInDocument } from "../auth/signInApi.ts";
import { useSignInFlow } from "../auth/useSignInFlow.ts";
import type { HostI18n } from "../i18n/createHostI18n.ts";

/**
 * The sign-in methods of a tenant origin. Login connectors (SSO) are not
 * part of the open-source platform yet, so it is the email code only
 * (ADR 0014 §1).
 */
const METHODS: readonly AuthMethod[] = [{ type: "email-code" }];

export interface SignInPageProps {
  readonly i18n: HostI18n;
  readonly api: SignInApi;
  readonly retryAfter: () => number | undefined;
  /** Sign in even with a session (`prompt=login`). */
  readonly forceSignIn?: boolean;
  /** A sign-in that already exists, e.g. from an accepted invitation. */
  readonly initial?: SignInDocument;
  /** Leaves for the return target once the session exists. */
  readonly onComplete: () => void;
}

/**
 * The platform's sign-in (`/sign-in?returnTo=…`, ADR G-0012 §3.3, ADR 0014):
 * the `LoginScreen` of `@funduslabs/ui` with the email, the 6-digit code,
 * the authenticator code or its first enrolment and the recovery codes,
 * then back to the return target. It never says whether an address exists.
 */
export function SignInPage({ i18n, api, retryAfter, forceSignIn, initial, onComplete }: SignInPageProps) {
  const flow = useSignInFlow({
    api,
    retryAfter,
    i18n,
    onComplete,
    ...(forceSignIn === undefined ? {} : { forceSignIn }),
    ...(initial === undefined ? {} : { initial }),
  });
  if (flow.recoveryCodesLost) {
    return (
      <AuthLayout
        title={i18n.t("signIn.recoveryCodesLostTitle")}
        description={i18n.t("signIn.recoveryCodesLostDescription")}
      >
        <Button variant="primary" size="lg" className="w-full" onClick={flow.onContinue}>
          {i18n.t("signIn.continue")}
        </Button>
      </AuthLayout>
    );
  }
  // A read failed: the form would act on a state that may have moved on.
  if (flow.stalled) {
    return (
      <AuthLayout title={i18n.t("signIn.loading")}>
        <div className="flex flex-col gap-4">
          <Alert tone="danger" role="alert">
            {flow.error}
          </Alert>
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            loading={flow.pending}
            disabled={flow.disabledActions.includes("submit")}
            onClick={() => void flow.retry()}
          >
            {i18n.t("signIn.retry")}
          </Button>
        </div>
      </AuthLayout>
    );
  }
  if (flow.step === undefined) {
    return (
      <AuthLayout title={i18n.t("signIn.loading")}>
        <div className="flex justify-center">
          <Spinner label={i18n.t("signIn.loading")} />
        </div>
      </AuthLayout>
    );
  }
  return (
    <LoginScreen
      productName={i18n.t("signIn.productName")}
      methods={METHODS}
      step={flow.step}
      error={flow.error}
      pending={flow.pending}
      disabledActions={flow.disabledActions}
      labels={loginScreenLabels[i18n.language]}
      onEmailSubmit={flow.onEmailSubmit}
      onEmailCodeSubmit={flow.onEmailCodeSubmit}
      onResendCode={flow.onResendCode}
      onMfaEnroll={flow.onMfaEnroll}
      onMfaSubmit={flow.onMfaSubmit}
      onRecoveryCodesSaved={flow.onRecoveryCodesSaved}
      onRestart={flow.onRestart}
    />
  );
}
