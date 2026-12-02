import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { formatRelationship } from "../mappers/formatRelationship.ts";
import { parseConsistency } from "../mappers/parseConsistency.ts";
import { toRelationshipObject } from "../mappers/toRelationshipObject.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";
import { pageOf } from "../services/pageOf.ts";
import { readTenantRelationships } from "../services/readTenantRelationships.ts";
import { requireProductCaller } from "../services/requireProductCaller.ts";
import { sendJson } from "../services/sendJson.ts";

/**
 * `GET /api/platform/v1/authz/relationships` (ADR G-0012 §6.1–2): the
 * product reads the relationships of its namespace in its token's tenant,
 * sorted and paged by `resource#relation@subject`.
 */
export async function getRelationships(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  requireProductCaller(caller);
  const relationships = await readTenantRelationships({
    state: input.state,
    tenantId: caller.tenantId,
    query: input.url.searchParams,
    consistency: parseConsistency(input.request.headers["fundus-consistency"]),
  });
  const page = pageOf({ items: relationships, keyOf: formatRelationship, url: input.url });
  sendJson(input.response, {
    status: 200,
    contentType: "application/json",
    body: { relationships: page.items.map(toRelationshipObject), links: page.links },
  });
}
