import { checkBulkPermissions } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ISubjectsInTenantArgs } from "../interfaces/ISubjectsInTenantArgs.ts";
import { spiceDbQuestionError } from "./spiceDbQuestionError.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/** How many objects one SpiceDB bulk check asks about. */
const BATCH_SIZE = 100;

/**
 * Which subjects belong to the request's tenant: the tenant itself, and
 * objects whose `tenant` relation names it (every definition has one). An
 * authorisation question about a subject of another tenant gets no answer
 * from it, so nothing of other tenants is revealed. The account of a service
 * of the installation has no `tenant`, so it belongs to none here
 * (`servicesEnabledInTenant`).
 *
 * @param context - The request.
 * @param input - The subjects and the freshness of the reads.
 * @returns Whether each subject belongs to the tenant, in order, or why SpiceDB failed (`spiceDbQuestionError`).
 */
export async function subjectsInTenant(
  context: IRequestContext,
  input: ISubjectsInTenantArgs,
): Promise<IResult<boolean[], IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const keys = [
    ...new Set(
      input.subjects
        .filter((subject) => subject.type !== "tenant")
        .map((subject) => `${subject.type}:${subject.id}`),
    ),
  ];
  const inTenant = new Map<string, boolean>();
  for (let start = 0; start < keys.length; start += BATCH_SIZE) {
    const batch = keys.slice(start, start + BATCH_SIZE);
    const result = await checkBulkPermissions(useSpiceDb(), {
      checks: batch.map((key) => ({
        resource: { type: key.slice(0, key.indexOf(":")), id: key.slice(key.indexOf(":") + 1) },
        permission: "tenant",
        subject: { type: "tenant", id: tenantId },
      })),
      consistency: input.consistency,
    });
    if (!result.isOk) return err(spiceDbQuestionError(result.error));
    batch.forEach((key, index) => inTenant.set(key, result.value.allowed[index] === true));
  }
  return ok(
    input.subjects.map((subject) =>
      subject.type === "tenant"
        ? subject.id === tenantId
        : (inTenant.get(`${subject.type}:${subject.id}`) ?? false),
    ),
  );
}
