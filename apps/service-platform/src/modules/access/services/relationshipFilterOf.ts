import type { ListRelationshipsQueryParameters } from "../../../generated/interfaces/ListRelationshipsQueryParameters.ts";
import type { ReadRelationshipsFilter } from "../../../shared/clients/spicedb/index.ts";
import { toSubjectReference } from "../mappers/toSubjectReference.ts";

/**
 * The SpiceDB filter of the `filter[…]` parameters of the relationship list.
 */
export function relationshipFilterOf(query: ListRelationshipsQueryParameters): ReadRelationshipsFilter {
  const subject =
    query["filter[subject]"] === undefined ? undefined : toSubjectReference(query["filter[subject]"]);
  return {
    ...(query["filter[resourceType]"] === undefined ? {} : { resourceType: query["filter[resourceType]"] }),
    ...(query["filter[resourceId]"] === undefined ? {} : { resourceId: query["filter[resourceId]"] }),
    ...(query["filter[relation]"] === undefined ? {} : { relation: query["filter[relation]"] }),
    ...(subject === undefined ? {} : { subject }),
  };
}
