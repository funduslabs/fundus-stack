import type { IMockApiParameter } from "./IMockApiParameter.ts";

/** What `mockApiLoader` reads of the context of a story. */
export interface IMockApiLoaderContext {
  readonly parameters: { readonly mockApi?: IMockApiParameter };
}
