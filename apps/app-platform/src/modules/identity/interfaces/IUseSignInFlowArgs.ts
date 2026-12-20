import type { Language } from "@fundusstack/module-sdk";
import type { ISignInApi } from "./ISignInApi.ts";
import type { ISignInDocument } from "./ISignInDocument.ts";

/** What the sign-in flow works with. */
export interface IUseSignInFlowArgs {
  /** The platform's sign-in API. */
  readonly api: ISignInApi;
  /** Seconds of the last `Retry-After`. */
  readonly retryAfter: () => number | undefined;
  /** The language of the screen. */
  readonly language: Language;
  /** Sign in even with a session (`prompt=login` of the authorization endpoint). */
  readonly shouldForceSignIn?: boolean;
  /** A sign-in that already exists, e.g. from an accepted invitation. */
  readonly initial?: ISignInDocument;
  /** The session exists: go to the return target. */
  readonly onComplete: () => void;
  /** Where a single sign-on returns to: the return target. */
  readonly returnTo?: string;
  /** The last single sign-on of this browser failed (`error=sso_failed`). */
  readonly hasSsoFailed?: boolean;
  /** Leaves for an identity provider's address. */
  readonly onRedirect?: (url: string) => void;
}
