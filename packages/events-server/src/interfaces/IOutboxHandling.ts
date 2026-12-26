import type { IResult, ILogger } from "@fundusstack/platform-sdk/core";
import type { IClaimedMessage } from "./IClaimedMessage.ts";
import type { IMessageFailure } from "./IMessageFailure.ts";

/**
 * How a service works off and records its claimed outbox messages; the
 * service owns the table, the dispatcher only the order of the steps.
 */
export interface IOutboxHandling<TMessage extends IClaimedMessage> {
  /** Works off one message (delivers its event, applies its changes). */
  readonly process: (message: TMessage) => Promise<IResult<void, unknown>>;
  /** Records that a message was worked off. */
  readonly markProcessed: (message: TMessage) => Promise<void>;
  /** Records a failed attempt, e.g. due again after a backoff or dead. */
  readonly markFailed: (failure: IMessageFailure<TMessage>) => Promise<void>;
  /** Where failures are reported: `warn`, and `error` for the failure of the last attempt. */
  readonly logger: ILogger;
  /** After how many attempts a message is given up. */
  readonly maxAttempts?: number;
}
