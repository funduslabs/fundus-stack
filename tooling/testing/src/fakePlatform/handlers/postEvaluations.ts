import { checkBulkPermissions, type SubjectReference } from "@funduslabs/authz";
import { FundusError } from "@funduslabs/core";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { parseConsistency } from "../mappers/parseConsistency.ts";
import { parseObjectReference } from "../mappers/parseObjectReference.ts";
import { parseSubjectReference } from "../mappers/parseSubjectReference.ts";
import { askSpiceDb } from "../services/askSpiceDb.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";
import { objectsInTenant } from "../services/objectsInTenant.ts";
import { readJsonBody } from "../services/readJsonBody.ts";
import { sendJson } from "../services/sendJson.ts";

/** Most checks of one evaluation. */
const MAX_CHECKS = 500;

/** A permission name. */
const PERMISSION_PATTERN = /^[a-z0-9_]+$/u;

/**
 * `POST /api/platform/v1/authz/evaluations` (ADR G-0012 §6.1–2): 1 to 500
 * checks in SpiceDB, one answer per item, nothing stored. The product asks
 * about anyone of its token's tenant; the subject defaults to the
 * principal of a forwarded JWT and must be named with the product
 * credential (`400`). A check whose resource or subject is outside the
 * tenant is never allowed, so asking for a relation directly reveals
 * nothing of other tenants either.
 */
export async function postEvaluations(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  const consistency = parseConsistency(input.request.headers["fundus-consistency"]);
  const body = await readJsonBody(input.request);
  const items = body["items"];
  if (!Array.isArray(items) || items.length < 1 || items.length > MAX_CHECKS) {
    throw new FundusError("bad_request", `items must hold 1 to ${MAX_CHECKS} checks.`, {
      status: 400,
      details: { source: { pointer: "/items" } },
    });
  }
  const checks = items.map((item: unknown, index) => {
    const record = (typeof item === "object" && item !== null ? item : {}) as Record<string, unknown>;
    const permission = record["permission"];
    if (typeof permission !== "string" || !PERMISSION_PATTERN.test(permission)) {
      throw new FundusError("bad_request", "permission must be a permission name.", {
        status: 400,
        details: { source: { pointer: `/items/${index}/permission` } },
      });
    }
    const subject: SubjectReference | undefined =
      record["subject"] === undefined
        ? caller.subject
        : parseSubjectReference(record["subject"], `/items/${index}/subject`);
    if (subject === undefined) {
      throw new FundusError("bad_request", "The product credential must name the subject.", {
        status: 400,
        details: { source: { pointer: `/items/${index}/subject` } },
      });
    }
    return {
      resource: parseObjectReference(record["resource"], `/items/${index}/resource`),
      permission,
      subject,
    };
  });
  const allowed = await askSpiceDb(async () => {
    const inTenant = await objectsInTenant({
      state: input.state,
      tenantId: caller.tenantId,
      objects: checks.flatMap((check) => [check.resource, check.subject]),
      consistency,
    });
    const answerable = checks.map(
      (_check, index) => inTenant[2 * index] === true && inTenant[2 * index + 1] === true,
    );
    const asked = checks.filter((_check, index) => answerable[index]);
    const result =
      asked.length === 0
        ? { allowed: [] }
        : await checkBulkPermissions(input.state, { checks: asked, consistency });
    let answered = 0;
    return answerable.map((member) => (member ? result.allowed[answered++] === true : false));
  });
  sendJson(input.response, {
    status: 200,
    contentType: "application/json",
    body: { results: allowed.map((value) => ({ allowed: value })) },
  });
}
