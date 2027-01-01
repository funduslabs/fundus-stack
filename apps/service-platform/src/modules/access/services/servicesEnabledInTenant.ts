import { checkBulkPermissions } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ISubjectsInTenantArgs } from "../interfaces/ISubjectsInTenantArgs.ts";
import { spiceDbQuestionError } from "./spiceDbQuestionError.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/** What the account of a service is on a tenant that has it enabled: `service` alone holds in every tenant. */
const RELATIONS = ["service", "member"] as const;

/**
 * Which subjects are the service account of a service of the installation
 * that the request's tenant has enabled: `tenant#service` and
 * `tenant#member` both name it. Such an account serves every tenant and has
 * no `tenant` relation, so `subjectsInTenant` does not find it. It may be
 * enabled in other tenants too: whoever asks about it must also check that
 * the resource belongs to the tenant.
 *
 * @param context - The request.
 * @param input - The subjects and the freshness of the reads.
 * @returns Whether each subject is such an account, in order, or why SpiceDB failed (`spiceDbQuestionError`).
 */
export async function servicesEnabledInTenant(
  context: IRequestContext,
  input: ISubjectsInTenantArgs,
): Promise<IResult<boolean[], IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const resource = { type: "tenant", id: tenant.value.id };
  const slugs = [
    ...new Set(
      input.subjects
        .filter(({ type, relation }) => type === "service_account" && relation === undefined)
        .map(({ id }) => id)
        .filter((id) => findRegisteredProduct(id) !== undefined),
    ),
  ];
  const result = await checkBulkPermissions(useSpiceDb(), {
    checks: slugs.flatMap((id) =>
      RELATIONS.map((permission) => ({ resource, permission, subject: { type: "service_account", id } })),
    ),
    consistency: input.consistency,
  });
  if (!result.isOk) return err(spiceDbQuestionError(result.error));
  const enabled = new Set(
    slugs.filter((_slug, index) =>
      RELATIONS.every(
        (_relation, offset) => result.value.allowed[index * RELATIONS.length + offset] === true,
      ),
    ),
  );
  return ok(
    input.subjects.map(
      ({ type, id, relation }) => type === "service_account" && relation === undefined && enabled.has(id),
    ),
  );
}
