import type { IConfirmation } from "./IConfirmation.ts";

/** The question before a change, for a `ConfirmDialog`. */
export interface IConfirmationState {
  /** The question while it is open. */
  readonly confirmation: IConfirmation | undefined;
  /** Asks a question. */
  readonly ask: (confirmation: IConfirmation) => void;
  /** Closes the question. */
  readonly close: () => void;
}
