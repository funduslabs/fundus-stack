import type { ILoginAction, ILoginStep } from "@fundusstack/ui";
import type { Dispatch, SetStateAction } from "react";
import type { IHostI18n } from "../../../interfaces/IHostI18n.ts";
import type { SignInApi } from "../services/signInApi.ts";
import type { PendingSignIn } from "../services/signInHistory.ts";

/** What the steps of the sign-in flow read and change. */
export interface SignInFlowContext {
  readonly api: SignInApi;
  readonly i18n: IHostI18n;
  /** Seconds of the last `Retry-After`. */
  readonly retryAfter: () => number | undefined;
  /** The session exists: go to the return target. */
  readonly onComplete: () => void;
  /** The sign-in in progress. */
  readonly signIn: () => PendingSignIn | undefined;
  /** Keeps the sign-in in progress, in memory and in the history entry, or drops it. */
  readonly remember: (signIn: PendingSignIn | undefined) => void;
  readonly setStep: Dispatch<SetStateAction<ILoginStep | undefined>>;
  readonly setError: (error: string | undefined) => void;
  readonly setPending: (pending: boolean) => void;
  readonly setStalled: (stalled: boolean) => void;
  readonly setRecoveryCodesLost: (lost: boolean) => void;
  readonly disableFor: (action: ILoginAction, seconds: number) => void;
}
