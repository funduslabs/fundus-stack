import { useEffect, useRef } from "react";
import { assertEventTypePattern } from "./eventTypes.ts";
import type { PlatformEventHandler, UseEvents } from "./interfaces/Platform.ts";

/** Subscribes `handler` to the events `type` names; returns the unsubscribe. */
export type SubscribeToEvents = (type: string, handler: PlatformEventHandler) => () => void;

/**
 * The `useEvents` hook of a platform object on top of `subscribe`. It
 * subscribes while the component is mounted and always calls the latest
 * `handler`, so an inline function does not resubscribe on every render.
 */
export function createUseEvents(subscribe: SubscribeToEvents): UseEvents {
  return function useEvents(type, handler) {
    assertEventTypePattern(type);
    const latest = useRef(handler);
    useEffect(() => {
      latest.current = handler;
    });
    // `subscribe` belongs to one platform: a provider with another platform resubscribes.
    const subscribeToPlatform = subscribe;
    useEffect(() => subscribeToPlatform(type, (event) => latest.current(event)), [type, subscribeToPlatform]);
  };
}
