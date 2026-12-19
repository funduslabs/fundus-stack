import type { IEventHandler } from "../interfaces/IEventHandler.ts";

/**
 * Calls every handler with the payload, each on its own: an error or a
 * rejected promise of one goes to `onError` and affects nobody else.
 * @param handlers The receivers; a copy is taken, so a handler may unsubscribe others.
 * @param payload The payload, or the envelope of a server event.
 * @param onError Gets the error of a handler.
 */
export function deliver(
  handlers: Iterable<IEventHandler<unknown>>,
  payload: unknown,
  onError: (error: unknown) => void,
): void {
  for (const handler of Array.from(handlers)) deliverTo(handler, payload, onError);
}

/** Calls one handler and sends its error or rejection to `onError`. */
function deliverTo(
  handler: IEventHandler<unknown>,
  payload: unknown,
  onError: (error: unknown) => void,
): void {
  try {
    const result: unknown = handler(payload);
    if (result instanceof Promise) result.catch(onError);
  } catch (error) {
    onError(error);
  }
}
