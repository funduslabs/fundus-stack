import { randomUUID } from "node:crypto";
import { checkBulkPermissions, type IConsistency } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAnswerChecksArgs } from "../interfaces/IAnswerChecksArgs.ts";
import type { IPreparedChecks } from "../interfaces/IPreparedChecks.ts";
import { assertPhaseUnchanged } from "../../../services/assertPhaseUnchanged.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { toInternalObject } from "./toInternalObject.ts";
import { toObjectReference } from "./toObjectReference.ts";
import { assertNoSchemaInternal } from "./assertNoSchemaInternal.ts";
import { bulkChecksOf } from "./bulkChecksOf.ts";
import { consistencyOf } from "./consistencyOf.ts";
import { resourcesInTenant } from "./resourcesInTenant.ts";
import { checksInTenant } from "./checksInTenant.ts";
import { spiceDbQuestionError } from "./spiceDbQuestionError.ts";
import { typesOfEnabledProducts } from "./typesOfEnabledProducts.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/**
 * Answers permission checks in SpiceDB, one per check in order; nothing is
 * stored. Never allowed are a subject of another tenant, a service of the
 * installation where it is not enabled (`checksInTenant`), a resource of
 * another tenant (`resourcesInTenant`), and a permission on a resource of a product that is
 * not enabled for the tenant (`typesOfEnabledProducts`). A permission is named as the schema names it
 * or by its id (`<slug>.<name>`); a permission of a customer service on
 * `tenant` (`x-invoices.approve`) is asked on its `customer_permission`
 * object, and a resource of a customer service (`x-invoices/invoice:42`)
 * on its `customer_resource` object (`toInternalObject`). A resource outside
 * the tenant is answered like one that does not exist. Unknown types or
 * permissions are `400`, and so are the relations internal to the schema
 * (`assertNoSchemaInternal`).
 *
 * @param context - The request.
 * @param input - The checks and the `Fundus-Consistency` of the request.
 * @returns Whether each check is allowed, in order, or why it could not be answered.
 */
export async function answerChecks(
  context: IRequestContext,
  input: IAnswerChecksArgs,
): Promise<IResult<boolean[], IRequestError>> {
  const internal = assertNoInternalChecks(input);
  if (!internal.isOk) return internal;
  const unchanged = await assertPhaseUnchanged(context);
  if (!unchanged.isOk) return unchanged;
  const consistency = consistencyOf(input.consistency);
  const prepared = await prepareChecks(context, { checks: input.checks, consistency });
  if (!prepared.isOk) return prepared;
  const { checks, isAsked, isNamed, types } = prepared.value;
  const result = await checkBulkPermissions(useSpiceDb(), { checks, consistency });
  if (!result.isOk) return err(spiceDbQuestionError(result.error));
  // SpiceDB is asked about every check first, so an unknown type or permission is `400` either way.
  const enabled = await typesOfEnabledProducts(context, types);
  if (!enabled.isOk) return enabled;
  let answered = 0;
  return ok(
    isAsked.map(
      (isOfTenant, index) =>
        isOfTenant &&
        result.value.allowed[answered++] === true &&
        isNamed[index] === true &&
        enabled.value[index] === true,
    ),
  );
}

/**
 * The questions to SpiceDB for the checks of a request: none for a subject
 * outside the tenant, and one about a new id, which no resource has, for a
 * resource outside it.
 *
 * @param context - The request.
 * @param input - The checks and the freshness of the reads.
 * @returns The questions, and per check whether it is asked, whether its resource may be named, and its type.
 */
async function prepareChecks(
  context: IRequestContext,
  input: Pick<IAnswerChecksArgs, "checks"> & { readonly consistency: IConsistency },
): Promise<IResult<IPreparedChecks, IRequestError>> {
  const { consistency } = input;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const subjects = input.checks.map((item) =>
    item.subject === undefined ? undefined : toInternalObject({ tenantId, object: item.subject }),
  );
  const resources = input.checks.map((item) =>
    toInternalObject({ tenantId, object: toObjectReference(item.resource) }),
  );
  const asked = await checksInTenant(context, { subjects, resources, consistency });
  if (!asked.isOk) return asked;
  const isAsked = asked.value;
  // The resource of a check that is not asked needs no question either.
  const named = await resourcesInTenant(context, {
    resources: resources.filter((_resource, index) => isAsked[index] === true),
    consistency,
  });
  if (!named.isOk) return named;
  let answered = 0;
  const isNamed = isAsked.map((isOfTenant) => isOfTenant && named.value[answered++] === true);
  const missingId = randomUUID();
  const checks = bulkChecksOf({
    permissions: input.checks.map((item) => item.permission),
    resources: resources.map((resource, index) =>
      isNamed[index] === true ? resource : { ...resource, id: missingId },
    ),
    subjects,
    inTenant: isAsked,
  });
  return ok({ checks, isAsked, isNamed, types: resources.map(({ type }) => type) });
}

/**
 * Refuses checks of relations internal to the schema (`400`).
 *
 * @param input - The checks.
 * @returns Nothing, or the refusal.
 */
function assertNoInternalChecks(input: IAnswerChecksArgs): IResult<void, IRequestError> {
  return assertNoSchemaInternal(
    input.checks.map((item) => ({
      type: toObjectReference(item.resource).type,
      permission: item.permission,
    })),
  );
}
