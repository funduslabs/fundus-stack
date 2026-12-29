import { Alert, AuthLayout, Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useAuthText } from "../hooks/useAuthText.ts";
import type { ISignInStalledProps } from "../interfaces/ISignInStalledProps.ts";

/**
 * The state of the sign-in could not be read: why, and a button that reads
 * it again. The form is not shown, as it would act on a state that may
 * have moved on.
 *
 * @param props See {@link ISignInStalledProps}.
 * @returns The screen.
 */
export function SignInStalled({ language, flow }: ISignInStalledProps): JSX.Element {
  const t = useAuthText(language);
  function handleRetry(): void {
    void flow.handleRetry();
  }
  return (
    <AuthLayout title={t.fixed("signInLoading")}>
      <div className="flex flex-col gap-4">
        <Alert tone="danger" role="alert">
          {flow.error}
        </Alert>
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          isLoading={flow.isPending}
          disabled={flow.disabledActions.includes("submit")}
          onClick={handleRetry}
        >
          {t.fixed("signInRetry")}
        </Button>
      </div>
    </AuthLayout>
  );
}
