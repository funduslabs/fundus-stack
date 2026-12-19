import { useEffect, useRef } from "react";
import type { IBusEvent } from "../interfaces/IBusEvent.ts";
import type { IEventHandler } from "../interfaces/IEventHandler.ts";
import type { IPayloadOf } from "../interfaces/IPayloadOf.ts";
import { usePlatformRuntime } from "./usePlatformRuntime.ts";

/**
 * Receives a browser event or a server event while the component is
 * mounted, always with the latest `handler`, so an inline function does not
 * subscribe again on every render. Events may be missed: refetch through the
 * API where it matters.
 *
 * ```tsx
 * useEvent(serverApproved, ({ data }) => void refetch());
 * ```
 * @param event The event, of `defineEvent` or `serverEvent`.
 * @param handler Gets the payload, or the envelope of a server event.
 */
export function useEvent<TEvent extends IBusEvent>(
  event: TEvent,
  handler: IEventHandler<IPayloadOf<TEvent>>,
): void;
/**
 * Receives a browser event or a server event while the component is mounted.
 *
 * @param event - The event, of `defineEvent` or `serverEvent`.
 * @param handler - Gets the payload, or the envelope of a server event.
 */
export function useEvent(event: IBusEvent, handler: IEventHandler<unknown>): void {
  const { bus } = usePlatformRuntime();
  const latest = useRef(handler);
  useEffect(() => {
    latest.current = handler;
  });
  useEffect(() => bus.subscribe(event, (payload) => latest.current(payload)), [bus, event]);
}
