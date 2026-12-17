import type { IMockApiHandlers } from "./IMockApiHandlers.ts";

/** `parameters.mockApi` of a story. */
export interface IMockApiParameter {
  readonly handlers?: IMockApiHandlers;
}
