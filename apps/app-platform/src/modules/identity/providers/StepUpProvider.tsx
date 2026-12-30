import type { JSX } from "react";
import { StepUpDialog } from "../components/StepUpDialog.tsx";
import { useStepUpRequest } from "../hooks/useStepUpRequest.ts";
import type { IStepUpProviderProps } from "../interfaces/IStepUpProviderProps.ts";
import { StepUpContext } from "./StepUpContext.ts";

/**
 * Lets the screens below ask for a new proof of identity (`useStepUp`):
 * opens the dialog that confirms the session with a code of an
 * authenticator app or a recovery code, and settles once the user
 * confirmed or cancelled.
 *
 * @param props See {@link IStepUpProviderProps}.
 * @returns The screens and the dialog.
 */
export function StepUpProvider({ children }: IStepUpProviderProps): JSX.Element {
  const { stepUp, isAsking, settle } = useStepUpRequest();
  return (
    <StepUpContext value={stepUp}>
      {children}
      <StepUpDialog open={isAsking} onSettled={settle} />
    </StepUpContext>
  );
}
