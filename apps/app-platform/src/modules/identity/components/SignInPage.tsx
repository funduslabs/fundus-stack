import { Alert, AuthLayout, Button, type IAuthMethod, LoginScreen, Spinner } from "@fundusstack/ui";
import type { ReactElement } from "react";
import type { SignInApi, SignInDocument } from "../services/signInApi.ts";
import { type SignInFlow, useSignInFlow } from "../hooks/useSignInFlow.ts";
import type { IHostI18n } from "../../../interfaces/IHostI18n.ts";

/**
 * The sign-in methods of a tenant origin. Login connectors (SSO) are not
 * part of the open-source platform yet, so it is the email code only
 * (ADR 0014 §1).
 */
const METHODS: readonly IAuthMethod[] = [{ type: "email-code" }];

export interface SignInPageProps {
  readonly i18n: IHostI18n;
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
 * the `LoginScreen` of `@fundusstack/ui` with the email, the 6-digit code,
 * the authenticator code or its first enrolment and the recovery codes,
 * then back to the return target. It never says whether an address exists.
 */
export function SignInPage({
  i18n,
  api,
  retryAfter,
  forceSignIn,
  initial,
  onComplete,
}: SignInPageProps): ReactElement {
  const flow = useSignInFlow({
    api,
    retryAfter,
    i18n,
    onComplete,
    ...(forceSignIn === undefined ? {} : { forceSignIn }),
    ...(initial === undefined ? {} : { initial }),
  });
  if (flow.recoveryCodesLost) return <RecoveryCodesLost i18n={i18n} onContinue={flow.onContinue} />;
  // A read failed: the form would act on a state that may have moved on.
  if (flow.stalled) return <SignInStalled i18n={i18n} flow={flow} />;
  if (flow.step === undefined) return <SignInLoading i18n={i18n} />;
  return (
    <LoginScreen
      productName={i18n.t("signIn.productName")}
      methods={METHODS}
      step={flow.step}
      error={flow.error}
      isPending={flow.pending}
      disabledActions={flow.disabledActions}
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

/** The enrolment completed, but its recovery codes cannot be shown again. */
function RecoveryCodesLost({
  i18n,
  onContinue,
}: {
  readonly i18n: IHostI18n;
  readonly onContinue: () => void;
}): ReactElement {
  return (
    <AuthLayout
      title={i18n.t("signIn.recoveryCodesLostTitle")}
      description={i18n.t("signIn.recoveryCodesLostDescription")}
    >
      <Button variant="primary" size="lg" className="w-full" onClick={onContinue}>
        {i18n.t("signIn.continue")}
      </Button>
    </AuthLayout>
  );
}

/** The state of the sign-in could not be read: why, and a button to read it again. */
function SignInStalled({
  i18n,
  flow,
}: {
  readonly i18n: IHostI18n;
  readonly flow: SignInFlow;
}): ReactElement {
  const handleRetry = (): void => void flow.retry();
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
          isLoading={flow.pending}
          disabled={flow.disabledActions.includes("submit")}
          onClick={handleRetry}
        >
          {i18n.t("signIn.retry")}
        </Button>
      </div>
    </AuthLayout>
  );
}

/** The sign-in while it resumes or completes. */
function SignInLoading({ i18n }: { readonly i18n: IHostI18n }): ReactElement {
  return (
    <AuthLayout title={i18n.t("signIn.loading")}>
      <div className="flex justify-center">
        <Spinner label={i18n.t("signIn.loading")} />
      </div>
    </AuthLayout>
  );
}
