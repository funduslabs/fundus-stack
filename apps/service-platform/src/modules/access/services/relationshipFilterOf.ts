import type { IReadRelationshipsFilter } from "@fundusstack/authz";
import type { ListRelationshipsQuery } from "../interfaces/ListRelationshipsQuery.ts";
import { toSubjectReference } from "./toSubjectReference.ts";

/**
 * The SpiceDB filter of the `filter[…]` parameters of the relationship list.
 */
export function relationshipFilterOf(query: ListRelationshipsQuery): IReadRelationshipsFilter {
  const subject =
    query["filter[subject]"] === undefined ? undefined : toSubjectReference(query["filter[subject]"]);
  return {
    ...(query["filter[resourceType]"] === undefined ? {} : { resourceType: query["filter[resourceType]"] }),
    ...(query["filter[resourceId]"] === undefined ? {} : { resourceId: query["filter[resourceId]"] }),
    ...(query["filter[relation]"] === undefined ? {} : { relation: query["filter[relation]"] }),
    ...(subject === undefined ? {} : { subject }),
  };
}
