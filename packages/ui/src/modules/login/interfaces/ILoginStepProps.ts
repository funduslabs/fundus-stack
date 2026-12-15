import type { ILoginAction } from "./ILoginAction.ts";

/** What every step of the `LoginScreen` gets from the screen. */
export interface ILoginStepProps {
  /** A request is in progress; the step's controls are disabled. */
  readonly isPending: boolean;
  /** Actions the host turned off, such as `resend` during a rate limit. */
  readonly disabledActions: readonly ILoginAction[];
}
