import type { INewMfaFactor } from "./INewMfaFactor.ts";

/** Props of `AddNameStep`. */
export interface IAddNameStepProps {
  /** Called with the new app once the platform added it. */
  readonly onAdded: (factor: INewMfaFactor) => void;
}
