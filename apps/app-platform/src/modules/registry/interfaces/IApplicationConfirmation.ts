import type { IApplication } from "@fundusstack/platform-sdk";
import type { IConfirmation } from "../../../interfaces/IConfirmation.ts";

/** The question before a block or unblock of an application. */
export interface IApplicationConfirmation {
  /** The question while it is open. */
  readonly confirmation: IConfirmation | undefined;
  /** Reads the application again and asks about it. */
  readonly ask: (application: IApplication) => Promise<void>;
  /** Closes the question. */
  readonly close: () => void;
}
