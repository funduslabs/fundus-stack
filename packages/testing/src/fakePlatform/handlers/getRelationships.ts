import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { fieldsetOf } from "../mappers/fieldsetOf.ts";
import { formatRelationship } from "../mappers/formatRelationship.ts";
import { parseConsistency } from "../mappers/parseConsistency.ts";
import { toRelationshipObject } from "../mappers/toRelationshipObject.ts";
import { readAuthzQuery } from "../services/readAuthzQuery.ts";
import { askSpiceDb } from "../services/askSpiceDb.ts";
import { assertCallerPermission } from "../services/assertCallerPermission.ts";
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
export async function getRelationships(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  await assertCallerPermission({ state: input.state, caller, permission: "platform_read_relationships" });
  const consistency = parseConsistency(input.request.headers["fundus-consistency"]);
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
  const relationships = await askSpiceDb(() =>
    readTenantRelationships({
      state: input.state,
      tenantId: caller.tenantId,
      query: url.searchParams,
      consistency,
    }),
  );
  const page = pageOf({ items: relationships, keyOf: formatRelationship, url });
  const data = page.items.map((relationship) => ({
    type: "relationships",
    id: formatRelationship(relationship),
    attributes: fieldsetOf(url.searchParams, "relationships", toRelationshipObject(relationship)),
  }));
  sendJson(input.response, { status: 200, body: { data, links: page.links } });
}
