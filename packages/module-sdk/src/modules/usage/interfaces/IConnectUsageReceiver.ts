import type { IUsageReceiver } from "./IUsageReceiver.ts";

/**
 * The value of a plugin of `platformUsageReceivers` that does not listen from
 * the start, for example because the person has to agree first. It is called
 * once with `connect`, which adds a receiver and returns the function that
 * removes it, any number of times. A receiver gets the page that is open when
 * it connects and nothing from before. Until then nothing is kept for it.
 */
export type IConnectUsageReceiver = (
  connect: (receiver: IUsageReceiver) => () => void,
) => void | Promise<void>;
