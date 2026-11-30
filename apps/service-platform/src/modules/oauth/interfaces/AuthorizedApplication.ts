import type { Application } from "./Application.ts";
import type { Consent } from "./Consent.ts";

/**
 * One user's authorisation of one application: the consents of the user
 * to it, for sign-in and per product.
 */
export interface AuthorizedApplication {
  /** The user. */
  readonly userId: string;
  /** The application. */
  readonly application: Application;
  /** The sign-in consent, if any. */
  readonly signIn?: Consent;
  /** The product consents. */
  readonly access: readonly Consent[];
  /** The first consent. */
  readonly authorizedAt: Date;
  /** The last use of any consent. */
  readonly lastUsedAt: Date | null;
}
