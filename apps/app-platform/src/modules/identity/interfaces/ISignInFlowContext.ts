import type { ILoginAction, ILoginStep } from "@fundusstack/module-sdk/components";
import type { Dispatch, SetStateAction } from "react";
import type { IIdentityTranslate } from "./IIdentityTranslate.ts";
import type { IPendingSignIn } from "./IPendingSignIn.ts";
import type { ISignInOffer } from "./ISignInOffer.ts";
import type { ISignInRequests } from "./ISignInRequests.ts";

/** What the steps of the sign-in flow read and change. */
export interface ISignInFlowContext {
  /** The requests of the flow. */
  readonly requests: ISignInRequests;
  /** The texts of the screen. */
  readonly t: IIdentityTranslate;
  /** A time as date and time in the language of the screen. */
  readonly formatTime: (time: Date) => string;
  /** Seconds of the last `Retry-After`. */
  readonly retryAfter: () => number | undefined;
  /** The session exists: go to the return target. */
  readonly onComplete: () => void;
  /** Where a single sign-on returns to. */
  readonly returnTo: string;
  /** Leaves for an identity provider's address. */
  readonly onRedirect: (url: string) => void;
  /** Shows the sign-in methods and the privacy notice of the address. */
  readonly setOffer: (offer: ISignInOffer) => void;
  /** The sign-in in progress. */
  readonly signIn: () => IPendingSignIn | undefined;
  /** Keeps the sign-in in progress, in memory and in the history entry, or drops it. */
  readonly remember: (signIn: IPendingSignIn | undefined) => void;
  /** Shows a step of the `LoginScreen`; `undefined` while the flow resumes or completes. */
  readonly setStep: Dispatch<SetStateAction<ILoginStep | undefined>>;
  /** Shows a message, or none. */
  readonly setError: (error: string | undefined) => void;
  /** Shows that a request is under way. */
  readonly setIsPending: (isPending: boolean) => void;
  /** Shows that the state of the sign-in could not be read. */
  readonly setIsStalled: (isStalled: boolean) => void;
  /** Shows that the recovery codes of a completed enrolment are lost. */
  readonly setHasLostRecoveryCodes: (hasLost: boolean) => void;
  /** Turns an action off for some seconds. */
  readonly disableFor: (action: ILoginAction, seconds: number) => void;
}
