import type { IEventBus } from "../interfaces/IEventBus.ts";
import type { ITestPublishedEvent } from "../interfaces/ITestPublishedEvent.ts";

/**
 * The event bus with every delivered browser event recorded in `published`.
 * @param bus The event bus.
 * @param published Where the delivered events go, in order.
 * @returns The recording bus.
 */
export function createRecordingBus(bus: IEventBus, published: ITestPublishedEvent[]): IEventBus {
  const recording: IEventBus = {
    ...bus,
    publish(publisher, event, payload) {
      const result = bus.publish(publisher, event, payload);
      if (result.isOk) published.push(Object.freeze({ publisher, event: event.id, payload }));
      return result;
    },
  };
  return Object.freeze(recording);
}
