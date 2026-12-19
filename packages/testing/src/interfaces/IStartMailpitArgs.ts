import type { IContainerImage } from "./IContainerImage.ts";

/**
 * Input of `startMailpit`.
 */
export interface IStartMailpitArgs extends IContainerImage {
  /**
   * Whether it refuses every recipient with `550`, as a mail server that
   * does not know the address (Mailpit's chaos triggers).
   */
  readonly shouldRefuseRecipients?: boolean;
}
