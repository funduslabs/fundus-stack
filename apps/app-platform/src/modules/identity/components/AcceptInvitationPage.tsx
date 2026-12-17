import type { JSX } from "react";
import type { IAcceptInvitationPageProps } from "../interfaces/IAcceptInvitationPageProps.ts";
import { AuthQueryProvider } from "../providers/AuthQueryProvider.tsx";
import { AcceptInvitationScreen } from "./AcceptInvitationScreen.tsx";

/**
 * Accepting an invitation (`/invitations/accept#token=…`, ADR G-0012 §3.3):
 * the user gives the name others see and accepts. The link proved the
 * address, so no email code follows; when the organization requires MFA,
 * the sign-in continues with the enrolment of an authenticator app. The
 * token stays in the fragment and in memory: it never reaches a server
 * log or the URL of a request. It runs without the console, with a query
 * client of its own.
 *
 * @param props See {@link IAcceptInvitationPageProps}.
 * @returns The page.
 */
export function AcceptInvitationPage(props: IAcceptInvitationPageProps): JSX.Element {
  return (
    <AuthQueryProvider>
      <AcceptInvitationScreen {...props} />
    </AuthQueryProvider>
  );
}
