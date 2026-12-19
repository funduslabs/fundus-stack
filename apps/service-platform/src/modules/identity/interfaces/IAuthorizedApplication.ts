import type { IApplication } from "./IApplication.ts";
import type { IConsent } from "./IConsent.ts";

/**
 * One user's authorisation of one application: the consents of the user
 * to it, for sign-in and per product.
 */
export interface IAuthorizedApplication {
  /** The user. */
  readonly userId: string;
  /** The application. */
  readonly application: IApplication;
  /** The sign-in consent, if any. */
  readonly signIn?: IConsent;
  /** The product consents. */
  readonly access: readonly IConsent[];
  /** The first consent. */
  readonly authorizedAt: Date;
  /** The last use of any consent. */
  readonly lastUsedAt: Date | null;
}
