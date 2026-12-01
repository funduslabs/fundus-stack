import type { AuthorizationView } from "./AuthorizationView.ts";

/**
 * A decided authorization and where the browser goes next.
 */
export interface DecidedAuthorization extends AuthorizationView {
  /** The application's `redirect_uri` with the code or the error. */
  readonly redirectUri: string;
}
