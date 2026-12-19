import type { RequestHandler } from "msw";

import type { IMockApiHandlers } from "../interfaces/IMockApiHandlers.ts";
import type { IMockApiParameter } from "../interfaces/IMockApiParameter.ts";

/**
 * The story's handlers as one list, in the order given.
 *
 * @param parameter - `parameters.mockApi` of the story, absent when it sets none.
 * @returns Every handler of the story; empty when there are none.
 */
export function handlersOf(parameter: IMockApiParameter | undefined): RequestHandler[] {
  const handlers = parameter?.handlers;
  if (handlers === undefined) return [];
  const lists: readonly (readonly RequestHandler[])[] = isList(handlers)
    ? [handlers]
    : Object.values(handlers);
  return lists.flat();
}

/** Whether the handlers are one list rather than named lists. */
function isList(handlers: IMockApiHandlers): handlers is readonly RequestHandler[] {
  return Array.isArray(handlers);
}
