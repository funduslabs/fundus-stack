import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IListPage, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IPageAuthorizedResourceIdsArgs } from "../interfaces/IPageAuthorizedResourceIdsArgs.ts";
import { assertNoSchemaInternal } from "./assertNoSchemaInternal.ts";
import { consistencyOf } from "./consistencyOf.ts";
import { lookupSubjectResourceIds } from "./lookupSubjectResourceIds.ts";
import { pageByIdentifier } from "./pageByIdentifier.ts";

/**
 * Lists the ids of the resources of a type a subject has a permission on
 * (SpiceDB `LookupResources`), sorted and paged by id. A subject of another
 * tenant has none, and a type of a product that is not enabled for the
 * tenant lists none (`typesOfEnabledProducts`). A type of a customer
 * service (`x-invoices/invoice`) lists the ids of its `customer_resource`
 * objects in the tenant, without their prefix. Unknown types or
 * permissions are `400`, and so are the relations internal to the schema
 * (`assertNoSchemaInternal`).
 *
 * @param context - The request.
 * @param input - The query, the subject and the `Fundus-Consistency` of the request.
 * @returns The page of ids, or why it could not be read.
 */
export async function pageAuthorizedResourceIds(
  context: IRequestContext,
  input: IPageAuthorizedResourceIdsArgs,
): Promise<IResult<IListPage<string>, IRequestError>> {
  const { query, subject } = input;
  const internal = assertNoSchemaInternal([
    { type: query["filter[type]"], permission: query["filter[permission]"] },
  ]);
  if (!internal.isOk) return internal;
  if (subject === undefined) return ok({ rows: [] });
  const consistency = consistencyOf(input.consistency);
  const ids = await lookupSubjectResourceIds(context, { query, subject, consistency });
  if (!ids.isOk) return ids;
  return pageByIdentifier({ items: [...new Set(ids.value)], idOf: (id) => id, query });
}
