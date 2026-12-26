import type { IJsonApiResource } from "@fundusstack/server-sdk/http";

/**
 * What `include` adds to a document of users.
 */
export interface IUserIncludes {
  /** The linkage of each user's requested relationships, by user id. */
  readonly relationships: ReadonlyMap<string, Readonly<Record<string, unknown>>>;
  /** The related resources, once each. */
  readonly included: readonly IJsonApiResource[];
}
