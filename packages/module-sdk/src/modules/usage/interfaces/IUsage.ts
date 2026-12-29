import type { IUsageAction } from "./IUsageAction.ts";

/** What a module reports with; without a receiver both functions do nothing. */
export interface IUsage {
  /** Reports an action in a flow of the module. `useUsageFlow` does it for a form or dialog. */
  readonly reportAction: <const TFlow extends string>(action: IUsageAction<TFlow>) => void;
  /** Reports an error the module caught: its name, its code and its stack trace without the message. */
  readonly reportError: (error: unknown) => void;
}
