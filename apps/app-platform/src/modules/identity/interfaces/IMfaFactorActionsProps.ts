import type { IMfaFactor } from "./IMfaFactor.ts";

/** Props of `MfaFactorActions`. */
export interface IMfaFactorActionsProps {
  /** The app the actions are for. */
  readonly factor: IMfaFactor;
  /** The platform keeps the app: it is the last active one while MFA is required. */
  readonly isLocked: boolean;
}
