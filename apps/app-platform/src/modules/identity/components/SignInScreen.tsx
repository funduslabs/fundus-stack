import { LoginScreen } from "@fundusstack/ui";
import type { JSX } from "react";
import { SIGN_IN_METHODS } from "../constants/SIGN_IN_METHODS.ts";
import { useAuthText } from "../hooks/useAuthText.ts";
import { useSignInFlow } from "../hooks/useSignInFlow.ts";
import type { ISignInPageProps } from "../interfaces/ISignInPageProps.ts";
import { AuthLoading } from "./AuthLoading.tsx";
import { RecoveryCodesLost } from "./RecoveryCodesLost.tsx";
import { SignInStalled } from "./SignInStalled.tsx";

/**
 * The step of the sign-in flow: the `LoginScreen`, or the screens for
 * lost recovery codes, a state that could not be read and loading.
 *
 * @param props See {@link ISignInPageProps}.
 * @returns The screen.
 */
export function SignInScreen({ i18n, forceSignIn, ...props }: ISignInPageProps): JSX.Element {
  const { language } = i18n;
  const t = useAuthText(language);
  const flow = useSignInFlow({ ...props, language, shouldForceSignIn: forceSignIn === true });
  if (flow.hasLostRecoveryCodes)
    return <RecoveryCodesLost language={language} onContinue={flow.handleContinue} />;
  // A read failed: the form would act on a state that may have moved on.
  if (flow.isStalled) return <SignInStalled language={language} flow={flow} />;
  if (flow.step === undefined) return <AuthLoading label={t("signInLoading")} />;
  return (
    <LoginScreen
      productName={t("signInProductName")}
      methods={SIGN_IN_METHODS}
      step={flow.step}
      error={flow.error}
      isPending={flow.isPending}
      disabledActions={flow.disabledActions}
      onEmailSubmit={flow.handleEmailSubmit}
      onEmailCodeSubmit={flow.handleEmailCodeSubmit}
      onResendCode={flow.handleResendCode}
      onMfaEnroll={flow.handleMfaEnroll}
      onMfaSubmit={flow.handleMfaSubmit}
      onRecoveryCodesSaved={flow.handleRecoveryCodesSaved}
      onRestart={flow.handleRestart}
    />
  );
}
