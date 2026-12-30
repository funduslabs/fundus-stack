import type { IMockApiParameter } from "./IMockApiParameter.ts";

/** What `mockApiLoader` reads of the context of a story. */
export interface IMockApiLoaderContext {
  /** The parameters of the story; `mockApi` is absent when the story mocks nothing. */
  readonly parameters: { readonly mockApi?: IMockApiParameter };
  /** The globals of the Storybook; `mockApi: "slow"` makes a delayed mock API slow. */
  readonly globals?: Readonly<Record<string, unknown>>;
}
