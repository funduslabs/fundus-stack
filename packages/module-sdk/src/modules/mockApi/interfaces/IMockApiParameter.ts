import type { IMockApiHandlers } from "./IMockApiHandlers.ts";

/** `parameters.mockApi` of a story. */
export interface IMockApiParameter {
  /** The handlers the story mocks the API with; absent for none. */
  readonly handlers?: IMockApiHandlers;
}
