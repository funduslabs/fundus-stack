import type { IJsonApiResource } from "@fundusstack/server-sdk/http";

/**
 * What `include` adds to a document of service accounts.
 */
export interface IServiceAccountIncludes {
  /** The linkage of each account's requested relationships, by account id. */
  readonly relationships: ReadonlyMap<string, Readonly<Record<string, unknown>>>;
  /** The related resources, once each. */
  readonly included: readonly IJsonApiResource[];
}
