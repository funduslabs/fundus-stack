import type { ContainerImageInput } from "./ContainerImageInput.ts";

/**
 * Input of `startMailpit`.
 */
export interface IMailpitArgs extends ContainerImageInput {
  /**
   * Whether it refuses every recipient with `550`, as a mail server that
   * does not know the address (Mailpit's chaos triggers).
   */
  readonly refusesRecipients?: boolean;
}
