import type { ILoginAction, ILoginStep } from "@fundusstack/module-sdk/components";
import type { ISignInOffer } from "./ISignInOffer.ts";

/** The state of the sign-in flow that the sign-in screen shows. */
export interface ISignInFlowState {
  /** The sign-in methods and the privacy notice of the address; `undefined` until they are read. */
  readonly offer: ISignInOffer | undefined;
  /** The step of the `LoginScreen`; `undefined` while the flow resumes or completes. */
  readonly step: ILoginStep | undefined;
  /**
   * The enrolment completed but its recovery codes cannot be shown again
   * (a reload before they were confirmed, or a lost answer): the user is
   * told so before going on.
   */
  readonly hasLostRecoveryCodes: boolean;
  /** The state could not be read (no connection); `handleRetry` reads it again. */
  readonly isStalled: boolean;
  /** The message of the last failure. */
  readonly error: string | undefined;
  /** Whether a request is under way. */
  readonly isPending: boolean;
  /** The actions that are off after a `429`. */
  readonly disabledActions: readonly ILoginAction[];
}
