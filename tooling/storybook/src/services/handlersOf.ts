import type { RequestHandler } from "msw";

import type { MockApiParameter } from "../interfaces/MockApiParameter.ts";

/** The story's handlers as one list, in the order given. */
export function handlersOf(parameter: MockApiParameter | undefined): RequestHandler[] {
  const handlers = parameter?.handlers;
  if (handlers === undefined) return [];
  return (Array.isArray(handlers) ? handlers : Object.values(handlers)).flat() as RequestHandler[];
}
