import { AuthLayout } from "@fundusstack/module-sdk/components";
import { type JSX, useState } from "react";
import { useAuthText } from "../hooks/useAuthText.ts";
import type { IAcceptInvitationPageProps } from "../interfaces/IAcceptInvitationPageProps.ts";
import type { ISignInDocument } from "../interfaces/ISignInDocument.ts";
import { hasSavedSignIn } from "../services/hasSavedSignIn.ts";
import { AcceptInvitationForm } from "./AcceptInvitationForm.tsx";
import { SignInPage } from "./SignInPage.tsx";

/**
 * The form that accepts the invitation, then the sign-in it continues
 * with; without a token, a note that the link is incomplete.
 *
 * @param props See {@link IAcceptInvitationPageProps}.
 * @returns The screen.
 */
export function AcceptInvitationScreen(props: IAcceptInvitationPageProps): JSX.Element {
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
      <AuthLayout
        title={t.fixed("invitationIncompleteTitle")}
        description={t.fixed("invitationIncompleteDescription")}
      />
    );
  }
  return <AcceptInvitationForm {...props} token={token} onSignIn={setSignIn} />;
}
