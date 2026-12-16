import { type IResult, ok } from "@fundusstack/core";
import type { FakeError } from "../interfaces/FakeError.ts";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { fieldsetOf } from "../mappers/fieldsetOf.ts";
import { formatRelationship } from "../mappers/formatRelationship.ts";
import { parseConsistency } from "../mappers/parseConsistency.ts";
import { toRelationshipObject } from "../mappers/toRelationshipObject.ts";
import { readAuthzQuery } from "../services/readAuthzQuery.ts";
import { checkCallerPermission } from "../services/checkCallerPermission.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";
import { pageOf } from "../services/pageOf.ts";
import { readTenantRelationships } from "../services/readTenantRelationships.ts";
import { sendJson } from "../services/sendJson.ts";

/**
 * `GET /api/platform/v1/authz/relationships` (ADR G-0012 §6.1–2): the
 * relationships of the product's namespace in the token's tenant, sorted and
 * paged by `resource#relation@subject`, with `platform.read_relationships`
 * (`403`): the product's own JWT, or a user granted `platform.view_access`,
 * who reads more namespaces on the platform than here.
 */
export async function getRelationships(input: FakeRequest): Promise<IResult<void, FakeError>> {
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
