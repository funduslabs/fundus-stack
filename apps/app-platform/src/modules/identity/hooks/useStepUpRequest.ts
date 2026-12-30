import { useCallback, useState } from "react";
import type { IStepUpRequest } from "../interfaces/IStepUpRequest.ts";

/**
 * Holds a change until the user gave a new proof of identity or cancelled.
 *
 * @returns What asks, whether it is asking, and what settles it.
 */
export function useStepUpRequest(): IStepUpRequest {
  const [settleRequest, setSettleRequest] = useState<((isConfirmed: boolean) => void) | undefined>(undefined);
  const stepUp = useCallback(() => new Promise<boolean>((resolve) => setSettleRequest(() => resolve)), []);
  function settle(isConfirmed: boolean): void {
    settleRequest?.(isConfirmed);
    setSettleRequest(undefined);
  }
  return { stepUp, isAsking: settleRequest !== undefined, settle };
}
