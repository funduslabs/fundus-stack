import type { INewMfaFactor } from "./INewMfaFactor.ts";

/** Props of `AddScanStep`. */
export interface IAddScanStepProps {
  /** The app just added, with its secret. */
  readonly factor: INewMfaFactor;
  /** Called with the app's recovery codes once its first code is confirmed. */
  readonly onConfirmed: (recoveryCodes: readonly string[]) => void;
}
