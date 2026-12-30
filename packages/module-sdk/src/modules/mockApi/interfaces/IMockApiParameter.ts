import type { IMockApiHandlers } from "./IMockApiHandlers.ts";

/** `parameters.mockApi` of a story. */
export interface IMockApiParameter {
  /** The handlers the story mocks the API with; absent for none. */
  readonly handlers?: IMockApiHandlers;
  /**
   * Whether every answer takes a short random time, as a real API does; `false` by default. Set it in
   * `.storybook/preview.tsx` to `import.meta.env.DEV`: on while somebody looks at the stories, off in the
   * built Storybook that the tests open. While it is on, a request that no handler answers gets no warning.
   */
  readonly isDelayed?: boolean;
}
