import { type JSX, useCallback, useState } from "react";
import { StepUpDialog } from "../components/StepUpDialog.tsx";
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
  const [settle, setSettle] = useState<((isConfirmed: boolean) => void) | undefined>(undefined);
  const stepUp = useCallback(() => new Promise<boolean>((resolve) => setSettle(() => resolve)), []);
  function handleSettled(isConfirmed: boolean): void {
    settle?.(isConfirmed);
    setSettle(undefined);
  }
  return (
    <StepUpContext value={stepUp}>
      {children}
      <StepUpDialog open={settle !== undefined} onSettled={handleSettled} />
    </StepUpContext>
  );
}
