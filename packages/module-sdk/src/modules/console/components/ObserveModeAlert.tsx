import type { JSX } from "react";
import { Alert } from "../../components/components/Alert.tsx";
import { Button } from "../../components/components/Button.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IObserveModeAlertProps } from "../interfaces/IObserveModeAlertProps.ts";

/**
 * The notice on the example console's overview page that a policy only observes.
 *
 * @param props See {@link IObserveModeAlertProps}.
 * @returns The alert with a button to the policies.
 */
export function ObserveModeAlert({ onReviewPolicies }: IObserveModeAlertProps): JSX.Element {
  const t = useConsoleText();
  function handleReviewPolicies(): void {
    onReviewPolicies();
  }
  return (
    <Alert
      tone="info"
      title={t("console.overviewPage.observeModeIsOnFor")}
      className="mb-6"
      actions={
        <Button size="sm" onClick={handleReviewPolicies}>
          {t("console.overviewPage.reviewPolicies")}
        </Button>
      }
    >
      {t("console.overviewPage.agentsMayOnlyPostTo")}
    </Alert>
  );
}
