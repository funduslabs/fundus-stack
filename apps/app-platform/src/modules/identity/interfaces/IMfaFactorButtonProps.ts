import type { IMfaFactor } from "./IMfaFactor.ts";

/** Props of `RenewCodesButton` and `RemoveFactorButton`. */
export interface IMfaFactorButtonProps {
  /** The app the button acts on. */
  readonly factor: IMfaFactor;
}
