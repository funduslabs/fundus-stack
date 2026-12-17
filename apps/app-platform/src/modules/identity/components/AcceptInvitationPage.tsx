import { AuthLayout } from "@fundusstack/ui";
import { type JSX, useState } from "react";
import { useAuthText } from "../hooks/useAuthText.ts";
import type { IAcceptInvitationPageProps } from "../interfaces/IAcceptInvitationPageProps.ts";
import type { ISignInDocument } from "../interfaces/ISignInDocument.ts";
import { hasSavedSignIn } from "../services/hasSavedSignIn.ts";
import { AcceptInvitationForm } from "./AcceptInvitationForm.tsx";
import { SignInPage } from "./SignInPage.tsx";

/**
 * Accepting an invitation (`/invitations/accept#token=…`, ADR G-0012 §3.3):
 * the user gives the name others see and accepts. The link proved the
 * address, so no email code follows; when the organization requires MFA,
 * the sign-in continues with the enrolment of an authenticator app. The
 * token stays in the fragment and in memory: it never reaches a server
 * log or the URL of a request. Without a token, a note says the link is
 * incomplete.
 *
 * @param props See {@link IAcceptInvitationPageProps}.
 * @returns The page.
 */
export function AcceptInvitationPage(props: IAcceptInvitationPageProps): JSX.Element {
  const { i18n, api, retryAfter, token, onComplete } = props;
  const t = useAuthText(i18n.language);
  const [signIn, setSignIn] = useState<ISignInDocument | undefined>(undefined);
  if (signIn !== undefined) {
    return (
      <SignInPage i18n={i18n} api={api} retryAfter={retryAfter} initial={signIn} onComplete={onComplete} />
    );
  }
  // A reload during the MFA enrolment: the token is gone, the sign-in resumes.
  if (token === undefined && hasSavedSignIn()) {
    return <SignInPage i18n={i18n} api={api} retryAfter={retryAfter} onComplete={onComplete} />;
  }
  if (token === undefined) {
    return (
      <AuthLayout title={t("invitationIncompleteTitle")} description={t("invitationIncompleteDescription")} />
    );
  }
  return <AcceptInvitationForm {...props} token={token} onSignIn={setSignIn} />;
}
