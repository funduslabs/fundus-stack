import type { IAddAuthenticator } from "./IAddAuthenticator.ts";

/** Props of `AddAuthenticatorSteps`. */
export interface IAddAuthenticatorStepsProps {
  /** The step that shows and what the steps hold. */
  readonly adding: IAddAuthenticator;
  /** Called when the user is done with the recovery codes. */
  readonly onDone: () => void;
}
