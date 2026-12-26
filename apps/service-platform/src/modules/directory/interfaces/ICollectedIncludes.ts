import type { IJsonApiResource } from "@fundusstack/server-sdk/http";

/**
 * The relationships and included resources of users or service accounts,
 * read in their transaction, and the permissions they name, which are
 * included after it.
 */
export interface ICollectedIncludes {
  /** The linkage of each resource's requested relationships, by id. */
  readonly relationships: ReadonlyMap<string, Readonly<Record<string, unknown>>>;
  /** The related users, teams and roles. */
  readonly included: readonly IJsonApiResource[];
  /** Ids of the permissions named. */
  readonly permissionIds: readonly string[];
}
