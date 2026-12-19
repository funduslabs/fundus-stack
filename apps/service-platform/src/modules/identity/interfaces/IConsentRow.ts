import type { IApplication } from "./IApplication.ts";
import type { IConsent } from "./IConsent.ts";

/**
 * A consent with its application.
 */
export interface IConsentRow {
  /** The consent. */
  readonly consent: IConsent;
  /** Its application. */
  readonly application: IApplication;
}
