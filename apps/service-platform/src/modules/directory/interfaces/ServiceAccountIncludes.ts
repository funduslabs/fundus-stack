import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";

/**
 * What `include` adds to a document of service accounts.
 */
export interface ServiceAccountIncludes {
  /** The linkage of each account's requested relationships, by account id. */
  readonly relationships: ReadonlyMap<string, Readonly<Record<string, unknown>>>;
  /** The related resources, once each. */
  readonly included: readonly JsonApiResource[];
}
