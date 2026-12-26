import { checkBulkPermissions, type IPermissionCheck } from "@fundusstack/server-sdk/spicedb";
import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IAnswerEvaluationsArgs } from "../interfaces/IAnswerEvaluationsArgs.ts";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import { parseConsistency } from "./parseConsistency.ts";
import { parseObjectReference } from "./parseObjectReference.ts";
import { parseSubjectReference } from "./parseSubjectReference.ts";
import { isJsonObject } from "./isJsonObject.ts";
import { isOfDisabledProduct } from "./isOfDisabledProduct.ts";
import { objectsInTenant } from "./objectsInTenant.ts";
import { readAttributes } from "./readAttributes.ts";
import { readAuthzQuery } from "./readAuthzQuery.ts";
import { sendJson } from "./sendJson.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { subjectOfCaller } from "./subjectOfCaller.ts";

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
 *
 * @param input - The request and its response, the shared state, the caller and which of the two documents it is.
 * @returns Nothing once the answer is written, or the error to answer with, e.g. `invalid_request`.
 */
export async function answerEvaluations(input: IAnswerEvaluationsArgs): Promise<IResult<void, IFakeError>> {
  const { caller, type } = input;
  const consistency = parseConsistency(input.request.headers["fundus-consistency"]);
  if (!consistency.isOk) return consistency;
  const query = readAuthzQuery(input.url, []);
  if (!query.isOk) return query;
  const read = await readAttributes(input.request, type);
  if (!read.isOk) return read;
  const checks = checksOf(input, read.value.attributes["checks"]);
  if (!checks.isOk) return checks;
  const result = await checkBulkPermissions(input.state, {
    checks: checks.value,
    consistency: consistency.value,
  });
  if (!result.isOk) return err(spiceDbFailure(result.error));
  const inTenant = await objectsInTenant({
    state: input.state,
    tenantId: caller.tenantId,
    objects: checks.value.flatMap((check) => [check.resource, check.subject]),
    consistency: consistency.value,
  });
  if (!inTenant.isOk) return inTenant;
  const results = checks.value.map((check, index) => ({
    isAllowed:
      inTenant.value[2 * index] === true &&
      inTenant.value[2 * index + 1] === true &&
      result.value.allowed[index] === true &&
      !isOfDisabledProduct({
        state: input.state,
        tenantId: caller.tenantId,
        resourceType: check.resource.type,
      }),
  }));
  sendJson(input.response, {
    status: 200,
    body: { data: { type, id: createUuidV7(), attributes: { results } } },
  });
  return ok(undefined);
}

/** The checks of the document; `400` when they are not 1 to 500 valid checks. */
function checksOf(input: IAnswerEvaluationsArgs, items: unknown): IResult<IPermissionCheck[], IFakeError> {
  if (!Array.isArray(items) || items.length < 1 || items.length > MAX_CHECKS) {
    return err(invalid("/data/attributes/checks", `checks must hold 1 to ${MAX_CHECKS} checks.`));
  }
  const checks: IPermissionCheck[] = [];
  for (const [index, item] of items.entries()) {
    const check = checkOf(input, item, `/data/attributes/checks/${index}`);
    if (!check.isOk) return check;
    checks.push(check.value);
  }
  return ok(checks);
}

/** One check of the document at `pointer`; `400` when it is no valid check. */
function checkOf(
  input: IAnswerEvaluationsArgs,
  item: unknown,
  pointer: string,
): IResult<IPermissionCheck, IFakeError> {
  const record = isJsonObject(item) ? item : {};
  const permission = record["permission"];
  if (typeof permission !== "string" || !PERMISSION_PATTERN.test(permission)) {
    return err(invalid(`${pointer}/permission`, "permission must be a permission name."));
  }
  if (input.type !== "subject-evaluations" && record["subject"] !== undefined) {
    return err(invalid(`${pointer}/subject`, "A check of this operation names no subject."));
  }
  const subject =
    record["subject"] === undefined
      ? ok(subjectOfCaller(input.state, input.caller))
      : parseSubjectReference(record["subject"], { pointer: `${pointer}/subject` });
  if (!subject.isOk) return subject;
  const resource = parseObjectReference(record["resource"], { pointer: `${pointer}/resource` });
  if (!resource.isOk) return resource;
  return ok({ resource: resource.value, permission, subject: subject.value });
}

/** `400` `invalid_request` at a pointer. */
function invalid(pointer: string, detail: string): IFakeError {
  return { code: "invalid_request", detail, source: { pointer } };
}
