import { lookupResources } from "@funduslabs/authz";
import { FundusError } from "@funduslabs/core";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { parseConsistency } from "../mappers/parseConsistency.ts";
import { parseSubjectReference } from "../mappers/parseSubjectReference.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";
import { objectsInTenant } from "../services/objectsInTenant.ts";
import { pageOf } from "../services/pageOf.ts";
import { sendJson } from "../services/sendJson.ts";

/**
 * `GET /api/platform/v1/authz/resources` (ADR G-0012 §6.1–2): the ids of
 * the resources of `filter[type]` the subject (`filter[subject]`, by
 * default the caller) has `filter[permission]` on, sorted and paged. The
 * same rules on the subject as for evaluations; a subject outside the
 * token's tenant has none.
 */
export async function getAuthorizedResources(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  const query = input.url.searchParams;
  const resourceType = query.get("filter[type]");
  const permission = query.get("filter[permission]");
  if (resourceType === null || permission === null) {
    throw new FundusError("bad_request", "filter[type] and filter[permission] are required.", {
      status: 400,
    });
  }
  const named = query.get("filter[subject]");
  const subject =
    named === null
      ? caller.kind === "principal"
        ? caller.subject
        : undefined
      : parseSubjectReference(named, "filter[subject]");
  if (subject === undefined) {
    throw new FundusError("bad_request", "The product must name filter[subject].", { status: 400 });
  }
  if (
    caller.kind === "principal" &&
    (subject.type !== caller.subject.type ||
      subject.id !== caller.subject.id ||
      subject.relation !== undefined)
  ) {
    throw new FundusError("permission_not_held", "Asking about another subject needs platform.view_access.", {
      status: 403,
    });
  }
  const consistency = parseConsistency(input.request.headers["fundus-consistency"]);
  const [member] = await objectsInTenant({
    state: input.state,
    tenantId: caller.tenantId,
    objects: [subject],
    consistency,
  });
  const ids =
    member === true
      ? await lookupResources(input.state, { resourceType, permission, subject, consistency })
      : [];
  const page = pageOf({ items: ids, keyOf: (id) => id, url: input.url });
  sendJson(input.response, {
    status: 200,
    contentType: "application/json",
    body: { resourceIds: page.items, links: page.links },
  });
}
