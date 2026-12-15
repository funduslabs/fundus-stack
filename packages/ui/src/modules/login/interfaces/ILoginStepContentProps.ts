import type { ILoginScreenProps } from "./ILoginScreenProps.ts";
import type { ILoginStep } from "./ILoginStep.ts";
import type { ILoginStepProps } from "./ILoginStepProps.ts";

/** Props of `LoginStepContent`: the screen's props with the defaults applied. */
export interface ILoginStepContentProps
  extends Omit<ILoginScreenProps, "step" | "isPending" | "disabledActions">, ILoginStepProps {
  /** The current step. */
  readonly step: ILoginStep;
}
