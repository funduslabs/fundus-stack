import { checkBulkPermissions, type SubjectReference } from "@fundusstack/authz";
import { createUuidV7, FundusError } from "@fundusstack/core";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { parseConsistency } from "../mappers/parseConsistency.ts";
import { parseObjectReference } from "../mappers/parseObjectReference.ts";
import { parseSubjectReference } from "../mappers/parseSubjectReference.ts";
import { askSpiceDb } from "../services/askSpiceDb.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";
import { isOfDisabledProduct } from "../services/isOfDisabledProduct.ts";
import { objectsInTenant } from "../services/objectsInTenant.ts";
import { readAttributes } from "../services/readAttributes.ts";
import { readAuthzQuery } from "../services/readAuthzQuery.ts";
import { sendJson } from "../services/sendJson.ts";
import { unwrapSpiceDb } from "../services/unwrapSpiceDb.ts";

/** Most checks of one evaluation. */
const MAX_CHECKS = 500;

/** A permission name. */
const PERMISSION_PATTERN = /^[a-z0-9_]+$/u;

/**
 * `POST /api/platform/v1/authz/evaluations` (ADR G-0012 §6.1–2): the 1 to
 * 500 checks of an `evaluations` document in SpiceDB, one result per check,
 * nothing stored. The product asks
 * about anyone of its token's tenant; the subject defaults to the
 * principal of a forwarded JWT and must be named with the product
 * credential (`400`). A check whose resource or subject is outside the
 * tenant is never allowed, so asking for a relation directly reveals
 * nothing of other tenants either, nor is one on the product's resources
 * while the tenant has not enabled it; SpiceDB still sees every check, so
 * an unknown type or permission is `400` wherever the resource belongs.
 */
export async function postEvaluations(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  const consistency = parseConsistency(input.request.headers["fundus-consistency"]);
  readAuthzQuery(input.url, []);
  const { attributes } = await readAttributes(input.request, "evaluations");
  const items = attributes["checks"];
  if (!Array.isArray(items) || items.length < 1 || items.length > MAX_CHECKS) {
    throw new FundusError("invalid_request", `checks must hold 1 to ${MAX_CHECKS} checks.`, {
      status: 400,
      details: { source: { pointer: "/data/attributes/checks" } },
    });
  }
  const checks = items.map((item: unknown, index) => {
    const record = (typeof item === "object" && item !== null ? item : {}) as Record<string, unknown>;
    const permission = record["permission"];
    if (typeof permission !== "string" || !PERMISSION_PATTERN.test(permission)) {
      throw new FundusError("invalid_request", "permission must be a permission name.", {
        status: 400,
        details: { source: { pointer: `/data/attributes/checks/${index}/permission` } },
      });
    }
    const subject: SubjectReference | undefined =
      record["subject"] === undefined
        ? caller.subject
        : parseSubjectReference(record["subject"], { pointer: `/data/attributes/checks/${index}/subject` });
    if (subject === undefined) {
      throw new FundusError("invalid_request", "The product credential must name the subject.", {
        status: 400,
        details: { source: { pointer: `/data/attributes/checks/${index}/subject` } },
      });
    }
    return {
      resource: parseObjectReference(record["resource"], {
        pointer: `/data/attributes/checks/${index}/resource`,
      }),
      permission,
      subject,
    };
  });
  const allowed = await askSpiceDb(async () => {
    const result = unwrapSpiceDb(await checkBulkPermissions(input.state, { checks, consistency }));
    const inTenant = await objectsInTenant({
      state: input.state,
      tenantId: caller.tenantId,
      objects: checks.flatMap((check) => [check.resource, check.subject]),
      consistency,
    });
    return checks.map(
      (check, index) =>
        inTenant[2 * index] === true &&
        inTenant[2 * index + 1] === true &&
        result.allowed[index] === true &&
        !isOfDisabledProduct({
          state: input.state,
          tenantId: caller.tenantId,
          resourceType: check.resource.type,
        }),
    );
  });
  const results = allowed.map((value) => ({ allowed: value }));
  sendJson(input.response, {
    status: 200,
    body: { data: { type: "evaluations", id: createUuidV7(), attributes: { results } } },
  });
}
