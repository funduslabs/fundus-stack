import type { IStepUp } from "./IStepUp.ts";

/** A new proof of identity a change waits for, and what shows the form for it. */
export interface IStepUpRequest {
  /** Asks for the proof; a change calls it. */
  readonly stepUp: IStepUp;
  /** Whether a change waits for the proof. */
  readonly isAsking: boolean;
  /** Lets the change go on with `true`, or ends it with `false`. */
  readonly settle: (isConfirmed: boolean) => void;
}
