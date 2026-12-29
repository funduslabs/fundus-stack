import type { IUsageEventContent } from "./IUsageEventContent.ts";
import type { IUsagePage } from "./IUsagePage.ts";
import type { IUsageReceiver } from "./IUsageReceiver.ts";

/** The receivers of a page and what reaches them; each on its own, so a failing one affects nobody else. */
export interface IUsageReceivers {
  /** Whether nobody listens, so that nothing has to be built. */
  readonly isEmpty: () => boolean;
  /** Adds a receiver; returns the function that removes it. */
  readonly add: (receiver: IUsageReceiver) => () => void;
  /** Tells every receiver, or only this one, a page at once. */
  readonly announce: (page: IUsagePage, only?: IUsageReceiver) => void;
  /** Hands an event to every receiver, or only this one, once the running code has finished. */
  readonly send: (content: IUsageEventContent, only?: IUsageReceiver) => void;
}
