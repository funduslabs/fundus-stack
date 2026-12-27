import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { fieldsetOf } from "./fieldsetOf.ts";
import { formatRelationship } from "./formatRelationship.ts";
import { parseConsistency } from "./parseConsistency.ts";
import { toRelationshipObject } from "./toRelationshipObject.ts";
import { readAuthzQuery } from "./readAuthzQuery.ts";
import { checkCallerPermission } from "./checkCallerPermission.ts";
import { authenticateCaller } from "./authenticateCaller.ts";
import { pageOf } from "./pageOf.ts";
import { readTenantRelationships } from "./readTenantRelationships.ts";
import { sendJson } from "./sendJson.ts";

/**
 * `GET /api/platform/v1/authz/relationships`: the
 * relationships of the product's namespace in the token's tenant, sorted and
 * paged by `resource#relation@subject`, with `platform.read_relationships`
 * (`403`): the product's own JWT, or a user granted `platform.view_access`,
 * who reads more namespaces on the platform than here.
 *
 * @param input - The caller's request with its filters, page and fieldset, the response to write and the state.
 * @returns Nothing once the page is written, or the error to answer (`401`, `403`, `400`, SpiceDB failure).
 */
export async function getRelationships(input: IFakeRequest): Promise<IResult<void, IFakeError>> {
  const caller = await authenticateCaller(input);
  if (!caller.isOk) return caller;
  const permitted = await checkCallerPermission({
    state: input.state,
    caller: caller.value,
    permission: "platform_read_relationships",
  });
  if (!permitted.isOk) return permitted;
  const consistency = parseConsistency(input.request.headers["fundus-consistency"]);
  if (!consistency.isOk) return consistency;
  const url = readAuthzQuery(input.url, [
    "filter[resourceType]",
    "filter[resourceId]",
    "filter[relation]",
    "filter[subject]",
    "page[size]",
    "page[after]",
    "page[before]",
    "fields[relationships]",
  ]);
  if (!url.isOk) return url;
  const relationships = await readTenantRelationships({
    state: input.state,
    tenantId: caller.value.tenantId,
    query: url.value.searchParams,
    consistency: consistency.value,
  });
  if (!relationships.isOk) return relationships;
  const page = pageOf({ items: relationships.value, keyOf: formatRelationship, url: url.value });
  if (!page.isOk) return page;
  const data = page.value.items.map((relationship) => ({
    type: "relationships",
    id: formatRelationship(relationship),
    attributes: fieldsetOf(url.value.searchParams, "relationships", toRelationshipObject(relationship)),
  }));
  sendJson(input.response, { status: 200, body: { data, links: page.value.links } });
  return ok(undefined);
}
