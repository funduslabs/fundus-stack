import type { MockApiHandlers } from "./MockApiHandlers.ts";

/** `parameters.mockApi` of a story. */
export interface MockApiParameter {
  readonly handlers?: MockApiHandlers;
}
