import type { IAuthorizationView } from "./IAuthorizationView.ts";

/**
 * A decided authorization and where the browser goes next.
 */
export interface IDecidedAuthorization extends IAuthorizationView {
  /** The application's `redirect_uri` with the code or the error. */
  readonly redirectUri: string;
}
