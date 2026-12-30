import type { JSX } from "react";
import { ConsentSkeleton } from "./ConsentSkeleton.tsx";
import { useAuthText } from "../hooks/useAuthText.ts";
import { useAuthorization } from "../hooks/useAuthorization.ts";
import { useConsentDecision } from "../hooks/useConsentDecision.ts";
import type { IConsentPageProps } from "../interfaces/IConsentPageProps.ts";
import { consentViewOf } from "../services/consentViewOf.ts";
import { AuthLoading } from "./AuthLoading.tsx";
import { ConsentForm } from "./ConsentForm.tsx";
import { ConsentNotice } from "./ConsentNotice.tsx";

/**
 * Reads the authorization of the address and shows it, or why it cannot;
 * after a decision the browser goes back to the application.
 *
 * @param props See {@link IConsentPageProps}.
 * @returns The screen.
 */
export function ConsentScreen({ i18n, fetch, authorizationId, navigate }: IConsentPageProps): JSX.Element {
  const { language } = i18n;
  const t = useAuthText(language);
  const read = useAuthorization(fetch, authorizationId);
  const decision = useConsentDecision(fetch, navigate);
  const view = consentViewOf({ authorizationId, read, decision });
  if (view.kind === "gone" || view.kind === "decided") {
    return <ConsentNotice language={language} isDecided={view.kind === "decided"} />;
  }
  if (view.kind !== "ready") {
    const error = view.kind === "loadFailed" ? t("consentLoadFailed") : undefined;
    return (
      <AuthLoading label={t("consentLoading")} {...(error === undefined ? {} : { error })}>
        <ConsentSkeleton />
      </AuthLoading>
    );
  }
  function handleDecide(isApproved: boolean): void {
    if (view.kind !== "ready") return;
    decision.decide({ authorization: view.authorization, isApproved });
  }
  return (
    <ConsentForm
      language={language}
      authorization={view.authorization}
      isLeaving={view.isLeaving}
      isBusy={decision.isBusy}
      error={view.hasDecisionFailed ? t("consentDecideFailed") : undefined}
      onDecide={handleDecide}
    />
  );
}
