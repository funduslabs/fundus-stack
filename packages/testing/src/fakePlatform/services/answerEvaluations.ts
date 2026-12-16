import { checkBulkPermissions, type SubjectReference } from "@fundusstack/authz";
import { createUuidV7, FundusError } from "@fundusstack/core";
import type { EvaluationsAnswerInput } from "../interfaces/EvaluationsAnswerInput.ts";
import { parseConsistency } from "../mappers/parseConsistency.ts";
import { parseObjectReference } from "../mappers/parseObjectReference.ts";
import { parseSubjectReference } from "../mappers/parseSubjectReference.ts";
import { askSpiceDb } from "./askSpiceDb.ts";
import { isOfDisabledProduct } from "./isOfDisabledProduct.ts";
import { objectsInTenant } from "./objectsInTenant.ts";
import { readAttributes } from "./readAttributes.ts";
import { readAuthzQuery } from "./readAuthzQuery.ts";
import { sendJson } from "./sendJson.ts";
import { subjectOfCaller } from "./subjectOfCaller.ts";
import { unwrapSpiceDb } from "./unwrapSpiceDb.ts";

/** Most checks of one evaluation. */
const MAX_CHECKS = 500;

/** A permission name. */
const PERMISSION_PATTERN = /^[a-z0-9_]+$/u;

/**
 * Answers the 1 to 500 checks of an `evaluations` or `subject-evaluations`
 * document in SpiceDB, one result per check, nothing stored. Only the second
 * may name subjects (`400` otherwise); the subject defaults to the caller. A
 * check whose resource or subject is outside the tenant is never allowed, so
 * asking for a relation directly reveals nothing of other tenants either, nor
 * is one on the product's resources while the tenant has not enabled it;
 * SpiceDB still sees every check, so an unknown type or permission is `400`
 * wherever the resource belongs.
 */
export async function answerEvaluations(input: EvaluationsAnswerInput): Promise<void> {
  const { caller, type } = input;
  const aboutSubjects = type === "subject-evaluations";
  const consistency = parseConsistency(input.request.headers["fundus-consistency"]);
  readAuthzQuery(input.url, []);
  const { attributes } = await readAttributes(input.request, type);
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
    if (!aboutSubjects && record["subject"] !== undefined) {
      throw new FundusError("invalid_request", "A check of this operation names no subject.", {
        status: 400,
        details: { source: { pointer: `/data/attributes/checks/${index}/subject` } },
      });
    }
    const subject: SubjectReference =
      record["subject"] === undefined
        ? subjectOfCaller(input.state, caller)
        : parseSubjectReference(record["subject"], { pointer: `/data/attributes/checks/${index}/subject` });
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
    body: { data: { type, id: createUuidV7(), attributes: { results } } },
  });
}
