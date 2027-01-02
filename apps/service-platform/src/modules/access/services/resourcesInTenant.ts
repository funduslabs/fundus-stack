import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { SHARED_DEFINITIONS } from "../constants/SHARED_DEFINITIONS.ts";
import type { IResourcesInTenantArgs } from "../interfaces/IResourcesInTenantArgs.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";

/**
 * Which resources the authorisation API may name to the request's tenant:
 * the tenant itself, objects that belong to it (`subjectsInTenant`), and
 * those of the definitions no tenant owns (`SHARED_DEFINITIONS`). The id of
 * a `customer_resource` names its tenant, so SpiceDB is not asked about it.
 *
 * @param context - The request.
 * @param input - The resources as SpiceDB stores them and the freshness of the reads.
 * @returns Whether each resource may be named, in order, or why SpiceDB failed (`spiceDbQuestionError`).
 */
export async function resourcesInTenant(
  context: IRequestContext,
  input: IResourcesInTenantArgs,
): Promise<IResult<boolean[], IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const known = input.resources.map(({ type, id }) => {
    if (type === "tenant") return id === tenant.value.id;
    if (type === "customer_resource") return id.startsWith(`${tenant.value.id}/`);
    return SHARED_DEFINITIONS.includes(type) ? true : undefined;
  });
  const asked = input.resources.filter((_resource, index) => known[index] === undefined);
  const found = await subjectsInTenant(context, { subjects: asked, consistency: input.consistency });
  if (!found.isOk) return found;
  let answered = 0;
  return ok(known.map((isKnown) => isKnown ?? found.value[answered++] === true));
}
