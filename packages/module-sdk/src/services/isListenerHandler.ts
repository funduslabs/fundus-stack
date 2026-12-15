import type { IListenerHandler } from "../interfaces/IListenerHandler.ts";

/**
 * Whether what a listener's `load` returned can be called as its handler.
 * @param value What `load` resolved to.
 * @returns `true` for a function.
 */
export function isListenerHandler(value: unknown): value is IListenerHandler<unknown> {
  return typeof value === "function";
}
