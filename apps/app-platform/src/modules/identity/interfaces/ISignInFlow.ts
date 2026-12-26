import type { IMfaSubmission, ISsoMethod } from "@fundusstack/module-sdk/components";
import type { ISignInFlowState } from "./ISignInFlowState.ts";

/** What the sign-in screen shows and what its `LoginScreen` calls. */
export interface ISignInFlow extends ISignInFlowState {
  /** Reads the state again after `isStalled`. */
  readonly handleRetry: () => Promise<void>;
  /** Goes on after `hasLostRecoveryCodes`. */
  readonly handleContinue: () => void;
  /** Starts a single sign-on with an identity provider. */
  readonly handleSsoSignIn: (method: ISsoMethod) => Promise<void>;
  /** Starts a sign-in with an email address. */
  readonly handleEmailSubmit: (email: string) => Promise<void>;
  /** Checks the code of the email. */
  readonly handleEmailCodeSubmit: (code: string) => Promise<void>;
  /** Sends the code of the email again. */
  readonly handleResendCode: () => Promise<void>;
  /** Starts the enrolment of an authenticator app. */
  readonly handleMfaEnroll: (name: string) => Promise<void>;
  /** Checks a code of an authenticator app or a recovery code. */
  readonly handleMfaSubmit: (submission: IMfaSubmission) => Promise<void>;
  /** The recovery codes are saved: goes on. */
  readonly handleRecoveryCodesSaved: () => void;
  /** Starts again with the email address. */
  readonly handleRestart: () => void;
}
