import { type IConsistency, lookupResources, type ISubjectReference } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IAnswerAuthorizedResourcesArgs } from "../interfaces/IAnswerAuthorizedResourcesArgs.ts";
import { fieldsetOf } from "./fieldsetOf.ts";
import { parseConsistency } from "./parseConsistency.ts";
import { parseSubjectReference } from "./parseSubjectReference.ts";
import { checkQueryPattern } from "./checkQueryPattern.ts";
import { isOfDisabledProduct } from "./isOfDisabledProduct.ts";
import { objectsInTenant } from "./objectsInTenant.ts";
import { pageOf } from "./pageOf.ts";
import { readAuthzQuery } from "./readAuthzQuery.ts";
import { sendJson } from "./sendJson.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { subjectOfCaller } from "./subjectOfCaller.ts";

/**
 * Answers the ids of the resources of `filter[type]` a subject has
 * `filter[permission]` on, sorted and paged: for `resources` the caller, for
 * `subject-resources` the required `filter[subject]`. A subject outside the
 * token's tenant has none, only resources of the tenant are listed, and none
 * of the product's while the tenant has not enabled it.
 *
 * @param input - The request and its response, the shared state, the caller and which of the two lists it is.
 * @returns Nothing once the answer is written, or the error to answer with, e.g. `invalid_request`.
 */
export async function answerAuthorizedResources(
  input: IAnswerAuthorizedResourcesArgs,
): Promise<IResult<void, IFakeError>> {
  const { type } = input;
  const consistency = parseConsistency(input.request.headers["fundus-consistency"]);
  if (!consistency.isOk) return consistency;
  const read = readLookup(input);
  if (!read.isOk) return read;
  const { url, resourceType, permission, subject } = read.value;
  const query = url.searchParams;
  const ids = await authorizedIdsOf(input, {
    resourceType,
    permission,
    subject,
    consistency: consistency.value,
  });
  if (!ids.isOk) return ids;
  const page = pageOf({ items: ids.value, keyOf: (id) => id, url });
  if (!page.isOk) return page;
  const data = page.value.items.map((id) => ({
    type,
    id,
    attributes: fieldsetOf(query, type, { resourceType }),
  }));
  sendJson(input.response, { status: 200, body: { data, links: page.value.links } });
  return ok(undefined);
}

/**
 * The query of the request, the resource type and permission it filters by,
 * and the subject: the required `filter[subject]` of `subject-resources`,
 * the caller otherwise; `400` for an unknown or malformed parameter.
 */
function readLookup(input: IAnswerAuthorizedResourcesArgs): IResult<
  {
    readonly url: URL;
    readonly resourceType: string;
    readonly permission: string;
    readonly subject: ISubjectReference;
  },
  IFakeError
> {
  const isAboutSubjects = input.type === "subject-resources";
  const url = readAuthzQuery(input.url, [
    "filter[type]",
    "filter[permission]",
    ...(isAboutSubjects ? ["filter[subject]"] : []),
    "page[size]",
    "page[after]",
    "page[before]",
    `fields[${input.type}]`,
  ]);
  if (!url.isOk) return url;
  const query = url.value.searchParams;
  const checked = checkFilters(query, isAboutSubjects);
  if (!checked.isOk) return checked;
  const subject = isAboutSubjects
    ? parseSubjectReference(query.get("filter[subject]"), { parameter: "filter[subject]" })
    : ok(subjectOfCaller(input.state, input.caller));
  if (!subject.isOk) return subject;
  return ok({
    url: url.value,
    resourceType: query.get("filter[type]") ?? "",
    permission: query.get("filter[permission]") ?? "",
    subject: subject.value,
  });
}

/** Checks the required filters: `filter[type]`, `filter[permission]` and, about subjects, `filter[subject]`. */
function checkFilters(query: URLSearchParams, isAboutSubjects: boolean): IResult<void, IFakeError> {
  const patterns = [
    { name: "filter[type]", pattern: /^[a-z0-9_/]+$/u, isRequired: true },
    { name: "filter[permission]", pattern: /^[a-z0-9_]+$/u, isRequired: true },
    ...(isAboutSubjects ? [{ name: "filter[subject]", pattern: /./u, isRequired: true }] : []),
  ];
  for (const pattern of patterns) {
    const checked = checkQueryPattern(query, pattern);
    if (!checked.isOk) return checked;
  }
  return ok(undefined);
}

/** The ids of the resources of the tenant the subject has the permission on; none for a subject of another tenant. */
async function authorizedIdsOf(
  input: IAnswerAuthorizedResourcesArgs,
  lookup: {
    readonly resourceType: string;
    readonly permission: string;
    readonly subject: ISubjectReference;
    readonly consistency: IConsistency;
  },
): Promise<IResult<string[], IFakeError>> {
  const { caller } = input;
  const { resourceType, consistency } = lookup;
  const member = await objectsInTenant({
    state: input.state,
    tenantId: caller.tenantId,
    objects: [lookup.subject],
    consistency,
  });
  if (!member.isOk) return member;
  if (member.value[0] !== true) return ok([]);
  const found = await lookupResources(input.state, lookup);
  if (!found.isOk) return err(spiceDbFailure(found.error));
  const inTenant = await objectsInTenant({
    state: input.state,
    tenantId: caller.tenantId,
    objects: found.value.map((id) => ({ type: resourceType, id })),
    consistency,
  });
  if (!inTenant.isOk) return inTenant;
  return ok(
    isOfDisabledProduct({ state: input.state, tenantId: caller.tenantId, resourceType })
      ? []
      : found.value.filter((_id, index) => inTenant.value[index] === true),
  );
}
