import type { RequestHandler } from "msw";
import type { IMockApiHandlers } from "../interfaces/IMockApiHandlers.ts";
import type { IMockApiParameter } from "../interfaces/IMockApiParameter.ts";

/**
 * The handlers of a story as one list, in the order given.
 * @param parameter `parameters.mockApi` of the story.
 * @returns The handlers, none without the parameter.
 */
export function handlersOf(parameter: IMockApiParameter | undefined): RequestHandler[] {
  const handlers = parameter?.handlers;
  if (handlers === undefined) return [];
  if (isHandlerList(handlers)) return [...handlers];
  return Object.values(handlers).flat();
}

function isHandlerList(handlers: IMockApiHandlers): handlers is readonly RequestHandler[] {
  return Array.isArray(handlers);
}
