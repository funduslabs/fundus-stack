import type { ISignInCodeLane } from "./ISignInCodeLane.ts";

/** A code that waits for `claimSignInCode` to decide whether it is mailed. */
export interface IClaimSignInCodeArgs extends ISignInCodeLane {
  /** The hash of the new code (`hashCode`). */
  readonly codeHash: string;
}
