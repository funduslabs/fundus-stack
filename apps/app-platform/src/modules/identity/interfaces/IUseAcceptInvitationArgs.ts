import type { ISignInApi } from "./ISignInApi.ts";
import type { ISignInDocument } from "./ISignInDocument.ts";

/** What accepting an invitation works with. */
export interface IUseAcceptInvitationArgs {
  /** The platform's sign-in API. */
  readonly api: ISignInApi;
  /** Seconds of the last `Retry-After`. */
  readonly retryAfter: () => number | undefined;
  /** The invitation is accepted and the session exists. */
  readonly onComplete: () => void;
  /** The invitation is accepted; the sign-in continues, with the enrolment the organization requires. */
  readonly onSignIn: (signIn: ISignInDocument) => void;
}
