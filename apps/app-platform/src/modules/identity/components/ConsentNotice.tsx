import { AuthLayout } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useAuthText } from "../hooks/useAuthText.ts";
import type { IConsentNoticeProps } from "../interfaces/IConsentNoticeProps.ts";

/**
 * The authorization is gone or was answered: the connection starts again
 * from the application.
 *
 * @param props See {@link IConsentNoticeProps}.
 * @returns The screen.
 */
export function ConsentNotice({ language, isDecided }: IConsentNoticeProps): JSX.Element {
  const t = useAuthText(language);
  return (
    <AuthLayout
      title={t.fixed(isDecided ? "consentDecidedTitle" : "consentGoneTitle")}
      description={t.fixed("consentStartAgain")}
    />
  );
}
