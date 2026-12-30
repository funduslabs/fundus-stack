import { useState } from "react";
import type { IAddAuthenticator } from "../interfaces/IAddAuthenticator.ts";
import type { INewMfaFactor } from "../interfaces/INewMfaFactor.ts";
import { useAddMfaFactor } from "./useAddMfaFactor.ts";
import { useStepUpRequest } from "./useStepUpRequest.ts";

/**
 * The steps of adding an authenticator app in one dialog. A new proof of
 * identity is one of them, not a dialog of its own.
 *
 * @returns The step that shows and what the steps hold.
 */
export function useAddAuthenticator(): IAddAuthenticator {
  const request = useStepUpRequest();
  const [hasAsked, setHasAsked] = useState(false);
  const add = useAddMfaFactor(() => {
    setHasAsked(true);
    return request.stepUp();
  });
  const [name, setName] = useState("");
  const [factor, setFactor] = useState<INewMfaFactor>();
  const [codes, setCodes] = useState<readonly string[]>();
  function submitName(): void {
    setHasAsked(false);
    add.mutate(name.trim(), { onSuccess: setFactor });
  }
  function reset(): void {
    if (request.isAsking) request.settle(false);
    add.reset();
    setName("");
    setFactor(undefined);
    setCodes(undefined);
  }
  return {
    // Until the app is added, so the name does not flash up between the proof and the QR code.
    step: stepOf(hasAsked && add.isPending, factor, codes),
    name,
    setName,
    submitName,
    isAdding: add.isPending,
    error: add.error,
    request,
    factor,
    codes,
    setCodes,
    reset,
  };
}

/** The step that shows for what is known so far. */
function stepOf(
  isProofNeeded: boolean,
  factor: INewMfaFactor | undefined,
  codes: readonly string[] | undefined,
): IAddAuthenticator["step"] {
  if (codes !== undefined) return "codes";
  if (factor !== undefined) return "scan";
  return isProofNeeded ? "stepUp" : "name";
}
