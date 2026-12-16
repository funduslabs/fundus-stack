import { checkBulkPermissions } from "@fundusstack/authz";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { SubjectsInput } from "../interfaces/SubjectsInput.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";

/** How many objects one SpiceDB bulk check asks about. */
const BATCH_SIZE = 100;

/**
 * Which subjects belong to the request's tenant: the tenant itself, and
 * objects whose `tenant` relation names it (every definition has one). An
 * authorisation question about a subject of another tenant gets no answer
 * from it, so nothing of other tenants is revealed.
 */
export async function subjectsInTenant(context: RequestContext, input: SubjectsInput): Promise<boolean[]> {
  const tenantId = requestTenantOf(context).id;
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
    const result = unwrapSpiceDb(
      await checkBulkPermissions(context, {
        checks: batch.map((key) => {
          const separator = key.indexOf(":");
          return {
            resource: { type: key.slice(0, separator), id: key.slice(separator + 1) },
            permission: "tenant",
            subject: { type: "tenant", id: tenantId },
          };
        }),
        consistency: input.consistency,
      }),
    );
    batch.forEach((key, index) => inTenant.set(key, result.allowed[index] === true));
  }
  return input.subjects.map((subject) =>
    subject.type === "tenant"
      ? subject.id === tenantId
      : (inTenant.get(`${subject.type}:${subject.id}`) ?? false),
  );
}
