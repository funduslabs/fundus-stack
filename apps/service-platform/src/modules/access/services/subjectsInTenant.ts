import { checkBulkPermissions } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ISubjectsInTenantArgs } from "../interfaces/ISubjectsInTenantArgs.ts";
import { spiceDbQuestionError } from "./spiceDbQuestionError.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/** How many objects one SpiceDB bulk check asks about, as many as one request may evaluate. */
const BATCH_SIZE = 500;

/** How many bulk checks run at once, so a long list takes little time and does not take all of SpiceDB. */
const PARALLEL_BATCHES = 4;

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
  const inTenant = new Set<string>();
  for (let start = 0; start < keys.length; start += BATCH_SIZE * PARALLEL_BATCHES) {
    const batches = Array.from({ length: PARALLEL_BATCHES }, (_batch, index) =>
      keys.slice(start + index * BATCH_SIZE, start + (index + 1) * BATCH_SIZE),
    );
    const results = await Promise.all(
      batches.map((batch) => keysInTenant({ keys: batch, tenantId, consistency: input.consistency })),
    );
    const failed = results.find((result) => !result.isOk);
    if (failed !== undefined) return failed;
    results.flatMap((result) => (result.isOk ? result.value : [])).forEach((key) => inTenant.add(key));
  }
  return ok(
    input.subjects.map((subject) =>
      subject.type === "tenant" ? subject.id === tenantId : inTenant.has(`${subject.type}:${subject.id}`),
    ),
  );
}

/**
 * One bulk check of which objects belong to a tenant.
 *
 * @param input - The objects as `<type>:<id>`, the tenant and the freshness of the read.
 * @returns The objects of the tenant, or why SpiceDB failed (`spiceDbQuestionError`).
 */
async function keysInTenant(
  input: Pick<ISubjectsInTenantArgs, "consistency"> & {
    readonly keys: readonly string[];
    readonly tenantId: string;
  },
): Promise<IResult<string[], IRequestError>> {
  const { keys, tenantId, consistency } = input;
  const result = await checkBulkPermissions(useSpiceDb(), {
    checks: keys.map((key) => ({
      resource: { type: key.slice(0, key.indexOf(":")), id: key.slice(key.indexOf(":") + 1) },
      permission: "tenant",
      subject: { type: "tenant", id: tenantId },
    })),
    consistency,
  });
  if (!result.isOk) return err(spiceDbQuestionError(result.error));
  return ok(keys.filter((_key, index) => result.value.allowed[index] === true));
}
