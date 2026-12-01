import type { ErrorObject } from "./ErrorObject.ts";

/**
 * A JSON:API error document.
 */
export interface ErrorDocument {
  /** One error object per problem. */
  readonly errors: readonly ErrorObject[];
}
