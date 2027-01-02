import { lookupResources } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ILookupSubjectResourceIdsArgs } from "../interfaces/ILookupSubjectResourceIdsArgs.ts";
import { customerResourcePrefixOf } from "./customerResourcePrefixOf.ts";
import { customerResourceTypeOf } from "./customerResourceTypeOf.ts";
import { resourcesInTenant } from "./resourcesInTenant.ts";
import { spiceDbQuestionError } from "./spiceDbQuestionError.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";
import { typesOfEnabledProducts } from "./typesOfEnabledProducts.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/**
 * The ids of the resources of a type a subject has a permission on (SpiceDB
 * `LookupResources`), unsorted: none for a subject of another tenant or a
 * type of a product that is not enabled for the tenant; for a type of a
 * customer service the ids of its `customer_resource` objects in the
 * tenant, without their prefix. The account of a service of the installation
 * gets none: it belongs to no single tenant. The ids are those of the
 * resources of the tenant and of the definitions no tenant owns
 * (`resourcesInTenant`).
 *
 * @param context - The request.
 * @param input - The query, the subject and the freshness of the reads.
 * @returns The ids, or why they could not be looked up (`spiceDbQuestionError`).
 */
export async function lookupSubjectResourceIds(
  context: IRequestContext,
  input: ILookupSubjectResourceIdsArgs,
): Promise<IResult<string[], IRequestError>> {
  const { query, subject, consistency } = input;
  const inTenant = await subjectsInTenant(context, { subjects: [subject], consistency });
  if (!inTenant.isOk) return inTenant;
  if (inTenant.value[0] !== true) return ok([]);
  const customerType = customerResourceTypeOf(query["filter[type]"]);
  const found = await lookupResources(useSpiceDb(), {
    resourceType: customerType === undefined ? query["filter[type]"] : "customer_resource",
    permission: query["filter[permission]"],
    subject,
    consistency,
  });
  if (!found.isOk) return err(spiceDbQuestionError(found.error));
  if (customerType !== undefined) {
    const tenant = requestTenantOf(context);
    if (!tenant.isOk) return tenant;
    const prefix = customerResourcePrefixOf({ tenantId: tenant.value.id, ...customerType });
    return ok(found.value.filter((id) => id.startsWith(prefix)).map((id) => id.slice(prefix.length)));
  }
  const enabled = await typesOfEnabledProducts(context, [query["filter[type]"]]);
  if (!enabled.isOk) return enabled;
  if (enabled.value[0] !== true) return ok([]);
  const resources = found.value.map((id) => ({ type: query["filter[type]"], id }));
  const named = await resourcesInTenant(context, { resources, consistency });
  return named.isOk ? ok(found.value.filter((_id, index) => named.value[index] === true)) : named;
}
