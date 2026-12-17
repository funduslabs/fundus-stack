/** What a confirmation asks and what it does. */
export interface IConfirmation {
  /** The question. */
  readonly title: string;
  /** What the change does. */
  readonly description: string;
  /** Facts that identify what is changed, e.g. a client id; shown below the description. */
  readonly details?: readonly string[];
  /** The label of the confirming action. */
  readonly confirm: string;
  /** Whether the change cannot be undone, so the action is shown as dangerous. */
  readonly isDanger?: boolean;
  /** The change; the dialog stays open while it runs and closes afterwards. */
  readonly run: () => Promise<void>;
}
