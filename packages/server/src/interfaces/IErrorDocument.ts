import type { IErrorObject } from "./IErrorObject.ts";

/**
 * A JSON:API error document.
 */
export interface IErrorDocument {
  /** One error object per problem. */
  readonly errors: readonly IErrorObject[];
}
