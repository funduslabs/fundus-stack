import type { ISignInCodeClaim } from "./ISignInCodeClaim.ts";
import type { ISignInCodeLane } from "./ISignInCodeLane.ts";

/** A code that is about to be mailed, for the limit of the installation. */
export interface ICountSignInCodeArgs extends ISignInCodeLane {
  /** What `claimSignInCode` decided. */
  readonly claim: ISignInCodeClaim;
  /** Who signs in; `null` when the address cannot. */
  readonly subjectId: string | null;
}
