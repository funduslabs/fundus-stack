import type { IAuthorizationDecision } from "./IAuthorizationDecision.ts";

/** The user's answer on the consent screen, as the screen shows it. */
export interface IConsentDecision {
  /** Saves the answer; the browser then goes back to the application. */
  readonly decide: (decision: IAuthorizationDecision) => void;
  /** Whether the answer is being saved, or was saved and the browser leaves. */
  readonly isBusy: boolean;
  /** Whether the browser is on its way back to the application. */
  readonly isLeaving: boolean;
  /** Why the last answer could not be saved; `undefined` when it did not fail. */
  readonly failure: unknown;
}
