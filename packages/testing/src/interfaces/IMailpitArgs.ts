import type { ContainerImageInput } from "./ContainerImageInput.ts";

/**
 * Input of `startMailpit`.
 */
export interface IMailpitArgs extends ContainerImageInput {
  /** Name on the run's network; `mailpit` when absent. */
  readonly name?: string;
  /**
   * Whether it refuses every recipient with `550`, as a mail server that
   * does not know the address (Mailpit's chaos triggers).
   */
  readonly refusesRecipients?: boolean;
}
