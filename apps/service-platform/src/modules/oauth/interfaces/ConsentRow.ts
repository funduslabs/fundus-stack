import type { Application } from "./Application.ts";
import type { Consent } from "./Consent.ts";

/**
 * A consent with its application.
 */
export interface ConsentRow {
  /** The consent. */
  readonly consent: Consent;
  /** Its application. */
  readonly application: Application;
}
