import { FundusError } from "@fundusstack/platform-sdk/core";
import { useContext } from "react";
import type { IStepUp } from "../interfaces/IStepUp.ts";
import { StepUpContext } from "../providers/StepUpContext.ts";

/**
 * Asks the user for a new proof of identity, for changes the platform
 * accepts only from a recently confirmed session.
 *
 * @returns The function that opens the confirmation.
 */
export function useStepUp(): IStepUp {
  const stepUp = useContext(StepUpContext);
  if (stepUp === undefined) throw new FundusError("internal", "useStepUp() needs the StepUpProvider.");
  return stepUp;
}
