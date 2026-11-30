import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";

/**
 * What `include` adds to a document of users.
 */
export interface UserIncludes {
  /** The linkage of each user's requested relationships, by user id. */
  readonly relationships: ReadonlyMap<string, Readonly<Record<string, unknown>>>;
  /** The related resources, once each. */
  readonly included: readonly JsonApiResource[];
}
