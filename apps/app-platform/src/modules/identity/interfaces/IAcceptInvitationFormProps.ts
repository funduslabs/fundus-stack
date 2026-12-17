import type { IAcceptInvitationPageProps } from "./IAcceptInvitationPageProps.ts";
import type { ISignInDocument } from "./ISignInDocument.ts";

/** Props of `AcceptInvitationForm`. */
export interface IAcceptInvitationFormProps extends IAcceptInvitationPageProps {
  /** The token of the invitation link. */
  readonly token: string;
  /** The sign-in continues after accepting, with the enrolment the organization requires. */
  readonly onSignIn: (signIn: ISignInDocument) => void;
}
