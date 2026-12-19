import type { IMockApiHandlers } from "./IMockApiHandlers.ts";

/** `parameters.mockApi` of a story. */
export interface IMockApiParameter {
  /** The MSW handlers of the story, as one list or as named lists; absent: the story makes no API request. */
  readonly handlers?: IMockApiHandlers;
}
