import type { ReactNode } from "react";

/** Props of `StepUpProvider`. */
export interface IStepUpProviderProps {
  /** The screens whose changes may need a new proof of identity. */
  readonly children: ReactNode;
}
