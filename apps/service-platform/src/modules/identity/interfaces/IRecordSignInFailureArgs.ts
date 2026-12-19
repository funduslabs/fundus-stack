import type { ISignInStep } from "./ISignInStep.ts";

/**
 * A wrong code entered in a sign-in.
 */
export interface IRecordSignInFailureArgs extends ISignInStep {
  /** The member of the request body that held the wrong code. */
  readonly pointer: string;
}
