import { lookupResources } from "@fundusstack/authz";
import type { ListPage } from "@fundusstack/server";
import { unwrapSpiceDb } from "../../../services/unwrapSpiceDb.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { SubjectResourcesInput } from "../interfaces/SubjectResourcesInput.ts";
import { customerResourcePrefixOf } from "./customerResourcePrefixOf.ts";
import { customerResourceTypeOf } from "./customerResourceTypeOf.ts";
import { askSpiceDb } from "./askSpiceDb.ts";
import { assertNoSchemaInternal } from "./assertNoSchemaInternal.ts";
import { consistencyOf } from "./consistencyOf.ts";
import { pageByIdentifier } from "./pageByIdentifier.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";
import { typesOfEnabledProducts } from "./typesOfEnabledProducts.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the ids of the resources of a type a subject has a permission on
 * (SpiceDB `LookupResources`), sorted and paged by id. A subject of another
 * tenant has none, and a type of a product that is not enabled for the
 * tenant lists none (`typesOfEnabledProducts`). A type of a customer
 * service (`x-invoices/invoice`) lists the ids of its `customer_resource`
 * objects in the tenant, without their prefix. Unknown types or
 * permissions are `400`, and so are the relations internal to the schema
 * (`assertNoSchemaInternal`).
 */
export async function pageAuthorizedResourceIds(
  context: RequestContext,
  input: SubjectResourcesInput,
): Promise<ListPage<string>> {
  const { query, subject } = input;
  assertNoSchemaInternal([{ type: query["filter[type]"], permission: query["filter[permission]"] }]);
  if (subject === undefined) return { rows: [] };
  const consistency = consistencyOf(input.consistency);
  const ids = await askSpiceDb(async () => {
    const [inTenant] = await subjectsInTenant(context, { subjects: [subject], consistency });
    if (inTenant !== true) return [];
    const customerType = customerResourceTypeOf(query["filter[type]"]);
    const found = unwrapSpiceDb(
      await lookupResources(context, {
        resourceType: customerType === undefined ? query["filter[type]"] : "customer_resource",
        permission: query["filter[permission]"],
        subject,
        consistency,
      }),
    );
    if (customerType !== undefined) {
      const prefix = customerResourcePrefixOf({
        tenantId: orThrowHttpError(requestTenantOf(context)).id,
        ...customerType,
      });
      return found.filter((id) => id.startsWith(prefix)).map((id) => id.slice(prefix.length));
    }
    const [enabled] = await typesOfEnabledProducts(context, [query["filter[type]"]]);
    return enabled === true ? found : [];
  });
  return pageByIdentifier({ items: [...new Set(ids)], idOf: (id) => id, query });
}
