import { lookupResources } from "@funduslabs/authz";
import { FundusError } from "@funduslabs/core";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { parseConsistency } from "../mappers/parseConsistency.ts";
import { parseSubjectReference } from "../mappers/parseSubjectReference.ts";
import { askSpiceDb } from "../services/askSpiceDb.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";
import { objectsInTenant } from "../services/objectsInTenant.ts";
import { pageOf } from "../services/pageOf.ts";
import { sendJson } from "../services/sendJson.ts";

/**
 * `GET /api/platform/v1/authz/resources` (ADR G-0012 §6.1–2): the ids of
 * the resources of `filter[type]` the subject (`filter[subject]`, by
 * default the principal of a forwarded JWT) has `filter[permission]` on,
 * sorted and paged. A subject outside the token's tenant has none, and
 * only resources of the tenant are listed.
 */
export async function getAuthorizedResources(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  const consistency = parseConsistency(input.request.headers["fundus-consistency"]);
  const query = input.url.searchParams;
  const resourceType = query.get("filter[type]");
  const permission = query.get("filter[permission]");
  if (resourceType === null || permission === null) {
    throw new FundusError("invalid_request", "filter[type] and filter[permission] are required.", {
      status: 400,
    });
  }
  const named = query.get("filter[subject]");
  const subject =
    named === null ? caller.subject : parseSubjectReference(named, { parameter: "filter[subject]" });
  if (subject === undefined) {
    throw new FundusError("invalid_request", "The product credential must name filter[subject].", {
      status: 400,
    });
  }
  const ids = await askSpiceDb(async () => {
    const [member] = await objectsInTenant({
      state: input.state,
      tenantId: caller.tenantId,
      objects: [subject],
      consistency,
    });
    if (member !== true) return [];
    const found = await lookupResources(input.state, { resourceType, permission, subject, consistency });
    const inTenant = await objectsInTenant({
      state: input.state,
      tenantId: caller.tenantId,
      objects: found.map((id) => ({ type: resourceType, id })),
      consistency,
    });
    return found.filter((_id, index) => inTenant[index] === true);
  });
  const page = pageOf({ items: ids, keyOf: (id) => id, url: input.url });
  sendJson(input.response, {
    status: 200,
    contentType: "application/json",
    body: { resourceIds: page.items, links: page.links },
  });
}
