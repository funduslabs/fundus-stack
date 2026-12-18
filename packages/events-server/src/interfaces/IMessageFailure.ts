import type { IClaimedMessage } from "./IClaimedMessage.ts";

/**
 * A failed attempt at a claimed message.
 */
export interface IMessageFailure<TMessage extends IClaimedMessage> {
  /** The message. */
  readonly message: TMessage;
  /** Why the attempt failed. */
  readonly error: string;
}
