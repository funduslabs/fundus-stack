import type { ReactNode } from "react";
/** What a confirmation asks and what it does. */
export interface IConfirmation {
  /** The question. */
  readonly title: ReactNode;
  /** What the change does. */
  readonly description: ReactNode;
  /** Facts that identify what is changed, e.g. a client id; shown below the description. */
  readonly details?: readonly string[];
  /** The label of the confirming action. */
  readonly confirm: ReactNode;
  /** Whether the change cannot be undone, so the action is shown as dangerous. */
  readonly isDanger?: boolean;
  /** The change; the dialog stays open while a promise it returns is pending, else it closes at once. */
  readonly run: () => Promise<void> | void;
  /** What the user must type before they can confirm, usually the name of what is deleted; `details` do not show then. */
  readonly word?: string | undefined;
}
