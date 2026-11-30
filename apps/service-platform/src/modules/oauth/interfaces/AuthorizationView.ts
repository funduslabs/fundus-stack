import type { Application } from "./Application.ts";
import type { PendingAuthorization } from "./PendingAuthorization.ts";

/**
 * A pending authorization with its application, for the consent screen.
 */
export interface AuthorizationView {
  /** The authorization. */
  readonly authorization: PendingAuthorization;
  /** Its application. */
  readonly application: Application;
}
