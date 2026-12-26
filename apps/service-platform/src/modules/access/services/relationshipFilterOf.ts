import type { IReadRelationshipsFilter } from "@fundusstack/server-sdk/spicedb";
import type { IListRelationshipsQuery } from "../interfaces/IListRelationshipsQuery.ts";
import { toSubjectReference } from "./toSubjectReference.ts";

/**
 * The SpiceDB filter of the `filter[…]` parameters of the relationship list.
 *
 * @param query - The validated query, of which only the `filter[…]` parameters are read.
 * @returns The filter, with a field for each parameter that is set.
 */
export function relationshipFilterOf(query: IListRelationshipsQuery): IReadRelationshipsFilter {
  const subject =
    query["filter[subject]"] === undefined ? undefined : toSubjectReference(query["filter[subject]"]);
  return {
    ...(query["filter[resourceType]"] === undefined ? {} : { resourceType: query["filter[resourceType]"] }),
    ...(query["filter[resourceId]"] === undefined ? {} : { resourceId: query["filter[resourceId]"] }),
    ...(query["filter[relation]"] === undefined ? {} : { relation: query["filter[relation]"] }),
    ...(subject === undefined ? {} : { subject }),
  };
}
