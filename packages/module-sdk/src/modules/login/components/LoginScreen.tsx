import type { JSX } from "react";
import { Alert } from "../../components/components/Alert.tsx";
import { AuthLayout } from "../../components/components/AuthLayout.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import { useStepFocus } from "../hooks/useStepFocus.ts";
import type { ILoginScreenProps } from "../interfaces/ILoginScreenProps.ts";
import { loginStepTexts } from "../services/loginStepTexts.ts";
import { LoginStepContent } from "./LoginStepContent.tsx";
import { RestartButton } from "./RestartButton.tsx";

/**
 * The one sign-in screen of the Fundus Stack: email, the 6-digit
 * email code, then MFA or its enrolment and the recovery codes. Controlled
 * and presentational: the host calls the platform's sign-in API and passes
 * the current `step`. Secrets are rendered from props only and never stored.
 *
 * @param props See {@link ILoginScreenProps}.
 * @returns The screen, in the `AuthLayout`.
 */
export function LoginScreen(props: ILoginScreenProps): JSX.Element {
  const { step = { kind: "email" }, error, isPending = false, disabledActions = [] } = props;
  const t = useUiTranslation();
  const body = useStepFocus(step, isPending);
  const { title, description } = loginStepTexts(step, props.productName, t);
  const canRestart = step.kind === "email-code" || step.kind === "mfa" || step.kind === "mfa-enrollment";
  return (
    <AuthLayout
      data-fundus="login"
      data-step={step.kind}
      title={title}
      description={description}
      logo={props.logo}
      footer={props.footer}
    >
      <div ref={body} className="flex flex-col gap-4">
        {error && (
          <Alert tone="danger" role="alert">
            {error}
          </Alert>
        )}
        <LoginStepContent {...props} step={step} isPending={isPending} disabledActions={disabledActions} />
        {canRestart && <RestartButton isPending={isPending} onRestart={props.onRestart} />}
      </div>
    </AuthLayout>
  );
}
