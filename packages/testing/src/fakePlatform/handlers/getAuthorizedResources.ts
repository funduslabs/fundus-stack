import { lookupResources } from "@fundusstack/authz";
import { FundusError } from "@fundusstack/core";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { fieldsetOf } from "../mappers/fieldsetOf.ts";
import { parseConsistency } from "../mappers/parseConsistency.ts";
import { parseSubjectReference } from "../mappers/parseSubjectReference.ts";
import { assertQueryPattern } from "../services/assertQueryPattern.ts";
import { readAuthzQuery } from "../services/readAuthzQuery.ts";
import { askSpiceDb } from "../services/askSpiceDb.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";
import { isOfDisabledProduct } from "../services/isOfDisabledProduct.ts";
import { objectsInTenant } from "../services/objectsInTenant.ts";
import { pageOf } from "../services/pageOf.ts";
import { sendJson } from "../services/sendJson.ts";
import { unwrapSpiceDb } from "../services/unwrapSpiceDb.ts";

/**
 * `GET /api/platform/v1/authz/resources` (ADR G-0012 §6.1–2): the ids of
 * the resources of `filter[type]` the subject (`filter[subject]`, by
 * default the principal of a forwarded JWT) has `filter[permission]` on,
 * sorted and paged. A subject outside the token's tenant has none, only
 * resources of the tenant are listed, and none of the product's while the
 * tenant has not enabled it.
 */
export async function getAuthorizedResources(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  const consistency = parseConsistency(input.request.headers["fundus-consistency"]);
  const url = readAuthzQuery(input.url, [
    "filter[type]",
    "filter[permission]",
    "filter[subject]",
    "page[size]",
    "page[after]",
    "page[before]",
    "fields[resources]",
  ]);
  const query = url.searchParams;
  assertQueryPattern(query, { name: "filter[type]", pattern: /^[a-z0-9_/]+$/u, required: true });
  assertQueryPattern(query, { name: "filter[permission]", pattern: /^[a-z0-9_]+$/u, required: true });
  const resourceType = query.get("filter[type]") ?? "";
  const permission = query.get("filter[permission]") ?? "";
  const named = query.get("filter[subject]");
  const subject =
    named === null ? caller.subject : parseSubjectReference(named, { parameter: "filter[subject]" });
  if (subject === undefined) {
    throw new FundusError("invalid_request", "The product credential must name filter[subject].", {
      status: 400,
      details: { source: { parameter: "filter[subject]" } },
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
    const found = unwrapSpiceDb(
      await lookupResources(input.state, { resourceType, permission, subject, consistency }),
    );
    const inTenant = await objectsInTenant({
      state: input.state,
      tenantId: caller.tenantId,
      objects: found.map((id) => ({ type: resourceType, id })),
      consistency,
    });
    return isOfDisabledProduct({ state: input.state, tenantId: caller.tenantId, resourceType })
      ? []
      : found.filter((_id, index) => inTenant[index] === true);
  });
  const page = pageOf({ items: ids, keyOf: (id) => id, url });
  const data = page.items.map((id) => ({
    type: "resources",
    id,
    attributes: fieldsetOf(query, "resources", { resourceType }),
  }));
  sendJson(input.response, { status: 200, body: { data, links: page.links } });
}
