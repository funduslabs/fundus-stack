import { deliver } from "../../../services/deliver.ts";
import type { ICreateUsageStoreArgs } from "../interfaces/ICreateUsageStoreArgs.ts";
import type { IUsageReceiver } from "../interfaces/IUsageReceiver.ts";
import type { IUsageReceivers } from "../interfaces/IUsageReceivers.ts";

/**
 * The receivers of usage events of a page. The error or rejection of one
 * goes to `onError` and affects neither the others nor the caller.
 *
 * @param args The version of the platform, which every event gets, and where errors go.
 * @returns The receivers, none at the start.
 */
export function createUsageReceivers({
  version,
  onError = (error) => globalThis.reportError(error),
}: ICreateUsageStoreArgs): IUsageReceivers {
  const receivers = new Set<IUsageReceiver>();
  const targetsOf = (only?: IUsageReceiver): IUsageReceiver[] =>
    only === undefined ? Array.from(receivers) : [only];
  return {
    isEmpty: () => receivers.size === 0,
    add(receiver) {
      receivers.add(receiver);
      return () => void receivers.delete(receiver);
    },
    announce(page, only) {
      const handlers = targetsOf(only).map((receiver) => () => receiver.onPageAnnounced?.(page));
      deliver(handlers, page, onError);
    },
    send(content, only) {
      const event = Object.freeze({ ...content, time: new Date().toISOString(), version });
      for (const receiver of targetsOf(only)) {
        setTimeout(() => {
          // Removed since: it gets nothing any more.
          if (receivers.has(receiver)) deliver([() => receiver.onEvent(event)], event, onError);
        }, 0);
      }
    },
  };
}
