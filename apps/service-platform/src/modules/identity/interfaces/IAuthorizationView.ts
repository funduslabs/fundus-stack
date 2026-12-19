import type { IApplication } from "./IApplication.ts";
import type { IPendingAuthorization } from "./IPendingAuthorization.ts";

/**
 * A pending authorization with its application, for the consent screen.
 */
export interface IAuthorizationView {
  /** The authorization. */
  readonly authorization: IPendingAuthorization;
  /** Its application. */
  readonly application: IApplication;
}
