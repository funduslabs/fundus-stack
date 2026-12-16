import { lookupResources } from "@fundusstack/authz";
import type { ListPage } from "@fundusstack/server";
import { subjectOf } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AuthorizedResourcesInput } from "../interfaces/AuthorizedResourcesInput.ts";
import { toSubjectReference } from "../mappers/toSubjectReference.ts";
import { askSpiceDb } from "./askSpiceDb.ts";
import { assertMayAskAbout } from "./assertMayAskAbout.ts";
import { consistencyOf } from "./consistencyOf.ts";
import { pageByIdentifier } from "./pageByIdentifier.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";
import { typesOfEnabledProducts } from "./typesOfEnabledProducts.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";

/**
 * Lists the ids of the resources of a type a subject has a permission on
 * (SpiceDB `LookupResources`), sorted and paged by id. The subject defaults
 * to the caller; another needs `platform.view_access` (`403`), and one of
 * another tenant has none. A type of a product that is not enabled for the
 * tenant lists none (`typesOfEnabledProducts`). Unknown types or
 * permissions are `400`.
 */
export async function listAuthorizedResourceIds(
  context: RequestContext,
  input: AuthorizedResourcesInput,
): Promise<ListPage<string>> {
  const { query } = input;
  const named = query["filter[subject]"];
  const subject = named === undefined ? subjectOf(context) : toSubjectReference(named);
  await assertMayAskAbout(context, subject === undefined ? [] : [subject]);
  if (subject === undefined) return { rows: [] };
  const consistency = consistencyOf(input.consistency);
  const ids = await askSpiceDb(async () => {
    const [inTenant] = await subjectsInTenant(context, { subjects: [subject], consistency });
    if (inTenant !== true) return [];
    const found = unwrapSpiceDb(
      await lookupResources(context, {
        resourceType: query["filter[type]"],
        permission: query["filter[permission]"],
        subject,
        consistency,
      }),
    );
    const [enabled] = await typesOfEnabledProducts(context, [query["filter[type]"]]);
    return enabled === true ? found : [];
  });
  return pageByIdentifier({ items: [...new Set(ids)], idOf: (id) => id, query });
}
