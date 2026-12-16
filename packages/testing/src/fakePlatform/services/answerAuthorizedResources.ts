import { lookupResources } from "@fundusstack/authz";
import type { ResourcesAnswerInput } from "../interfaces/ResourcesAnswerInput.ts";
import { fieldsetOf } from "../mappers/fieldsetOf.ts";
import { parseConsistency } from "../mappers/parseConsistency.ts";
import { parseSubjectReference } from "../mappers/parseSubjectReference.ts";
import { askSpiceDb } from "./askSpiceDb.ts";
import { assertQueryPattern } from "./assertQueryPattern.ts";
import { isOfDisabledProduct } from "./isOfDisabledProduct.ts";
import { objectsInTenant } from "./objectsInTenant.ts";
import { pageOf } from "./pageOf.ts";
import { readAuthzQuery } from "./readAuthzQuery.ts";
import { sendJson } from "./sendJson.ts";
import { subjectOfCaller } from "./subjectOfCaller.ts";
import { unwrapSpiceDb } from "./unwrapSpiceDb.ts";

/**
 * Answers the ids of the resources of `filter[type]` a subject has
 * `filter[permission]` on, sorted and paged: for `resources` the caller, for
 * `subject-resources` the required `filter[subject]`. A subject outside the
 * token's tenant has none, only resources of the tenant are listed, and none
 * of the product's while the tenant has not enabled it.
 */
export async function answerAuthorizedResources(input: ResourcesAnswerInput): Promise<void> {
  const { caller, type } = input;
  const aboutSubjects = type === "subject-resources";
  const consistency = parseConsistency(input.request.headers["fundus-consistency"]);
  const url = readAuthzQuery(input.url, [
    "filter[type]",
    "filter[permission]",
    ...(aboutSubjects ? ["filter[subject]"] : []),
    "page[size]",
    "page[after]",
    "page[before]",
    `fields[${type}]`,
  ]);
  const query = url.searchParams;
  assertQueryPattern(query, { name: "filter[type]", pattern: /^[a-z0-9_/]+$/u, required: true });
  assertQueryPattern(query, { name: "filter[permission]", pattern: /^[a-z0-9_]+$/u, required: true });
  if (aboutSubjects) assertQueryPattern(query, { name: "filter[subject]", pattern: /./u, required: true });
  const resourceType = query.get("filter[type]") ?? "";
  const permission = query.get("filter[permission]") ?? "";
  const subject = aboutSubjects
    ? parseSubjectReference(query.get("filter[subject]"), { parameter: "filter[subject]" })
    : subjectOfCaller(input.state, caller);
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
    type,
    id,
    attributes: fieldsetOf(query, type, { resourceType }),
  }));
  sendJson(input.response, { status: 200, body: { data, links: page.links } });
}
