import type { ILoginAction } from "@fundusstack/module-sdk/components";

/** The actions of the `LoginScreen` that are off for a while, and how to turn one off. */
export interface IDisabledActions {
  /** The actions that are off. */
  readonly disabledActions: readonly ILoginAction[];
  /** Turns an action off for some seconds. */
  readonly disableFor: (action: ILoginAction, seconds: number) => void;
}
