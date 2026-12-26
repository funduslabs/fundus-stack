import { err, type IError, ok } from "@fundusstack/platform-sdk/core";
import type { ICreateEventBusArgs } from "../interfaces/ICreateEventBusArgs.ts";
import type { IBusEvent } from "../interfaces/IBusEvent.ts";
import type { IEventBus } from "../interfaces/IEventBus.ts";
import type { IEventHandler } from "../interfaces/IEventHandler.ts";
import { checkEvent } from "./checkEvent.ts";
import { createListenerHandler } from "./createListenerHandler.ts";
import { deliver } from "./deliver.ts";
import { fieldOf } from "./fieldOf.ts";
import { isServerEvent } from "./isServerEvent.ts";

/**
 * The event bus of a page, shared by the host and every module. Browser
 * events are delivered at once to the receivers in this tab and go nowhere
 * else: no replay, no answer. Server events come from the realtime channel
 * and are read-only. A failing handler affects nobody else.
 * @param args The realtime channel and where errors of handlers go.
 * @returns The bus.
 */
export function createEventBus(args: ICreateEventBusArgs = {}): IEventBus {
  const onError = args.onError ?? ((error: unknown) => globalThis.reportError(error));
  const receivers = new Map<string, Set<IEventHandler<unknown>>>();
  const unsubscribers = new Set<() => void>();
  let isClosed = false;
  const bus: IEventBus = {
    publish(publisher, event, payload) {
      const refusal = publishRefusal(publisher, event);
      if (refusal !== undefined) return err(refusal);
      if (!isClosed) deliver(receivers.get(event.id) ?? [], payload, onError);
      return ok(undefined);
    },
    subscribe(event, handler) {
      const reason = checkEvent(event);
      if (reason !== undefined)
        onError({ code: "bad_request", detail: `The subscription is refused: ${reason}.` });
      if (reason !== undefined || isClosed) return () => undefined;
      const unsubscribe = isServerEvent(event)
        ? (args.server?.subscribe(event.id, (envelope) => deliver([handler], envelope, onError)) ??
          (() => undefined))
        : addReceiver(receivers, event.id, handler);
      unsubscribers.add(unsubscribe);
      return () => {
        unsubscribers.delete(unsubscribe);
        unsubscribe();
      };
    },
    listen: (listenArgs) =>
      bus.subscribe(listenArgs.listener.event, createListenerHandler(listenArgs, onError)),
    close() {
      isClosed = true;
      for (const unsubscribe of unsubscribers) unsubscribe();
      unsubscribers.clear();
      receivers.clear();
    },
  };
  return bus;
}

/** Why `publisher` may not publish `event`; `undefined` if it may. */
function publishRefusal(publisher: string, event: IBusEvent): IError | undefined {
  if (isServerEvent(event)) {
    return { code: "forbidden", detail: `${event.id} is a server event: it is received, never published.` };
  }
  const reason = checkEvent(event);
  if (reason !== undefined) return { code: "bad_request", detail: `The event is refused: ${reason}.` };
  const owner = event.id.slice(0, event.id.indexOf("."));
  if (fieldOf(event, "direction") === "emitted" && owner !== publisher) {
    return { code: "forbidden", detail: `${publisher} may not publish ${event.id}: only ${owner} emits it.` };
  }
  return undefined;
}

/** Adds a receiver of a browser event; returns the function that removes it. */
function addReceiver(
  receivers: Map<string, Set<IEventHandler<unknown>>>,
  id: string,
  handler: IEventHandler<unknown>,
): () => void {
  const handlers = receivers.get(id) ?? new Set();
  handlers.add(handler);
  receivers.set(id, handlers);
  return () => {
    handlers.delete(handler);
    if (handlers.size === 0 && receivers.get(id) === handlers) receivers.delete(id);
  };
}
