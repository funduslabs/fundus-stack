import type { JSX } from "react";
import { useStepFocus } from "../hooks/useStepFocus.ts";
import type { IAddAuthenticatorStepsProps } from "../interfaces/IAddAuthenticatorStepsProps.ts";
import { AddNameStep } from "./AddNameStep.tsx";
import { AddScanStep } from "./AddScanStep.tsx";
import { RecoveryCodesStep } from "./RecoveryCodesStep.tsx";
import { StepUpStep } from "./StepUpStep.tsx";

/**
 * The step of adding an authenticator app that shows, in the one dialog for all of them.
 *
 * @param props See {@link IAddAuthenticatorStepsProps}.
 * @returns The step.
 */
export function AddAuthenticatorSteps({ adding, onDone }: IAddAuthenticatorStepsProps): JSX.Element {
  const { step, factor, codes, request } = adding;
  const steps = useStepFocus(step);
  return (
    <div ref={steps} className="flex min-h-0 flex-col">
      {step === "name" && (
        <AddNameStep
          name={adding.name}
          onNameChange={adding.setName}
          onSubmit={adding.submitName}
          isPending={adding.isAdding}
          error={adding.error}
        />
      )}
      {step === "stepUp" && <StepUpStep onSettled={request.settle} isChanging={!request.isAsking} />}
      {step === "scan" && factor !== undefined && (
        <AddScanStep factor={factor} onConfirmed={adding.setCodes} />
      )}
      {codes !== undefined && <RecoveryCodesStep codes={codes} onDone={onDone} />}
    </div>
  );
}
