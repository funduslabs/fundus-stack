import { subjectOf } from "../../../shared/authorization/index.ts";
import { lookupResources } from "../../../shared/clients/spicedb/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AuthorizedResourcesInput } from "../interfaces/AuthorizedResourcesInput.ts";
import type { IdPage } from "../interfaces/IdPage.ts";
import { toSubjectReference } from "../mappers/toSubjectReference.ts";
import { askSpiceDb } from "./askSpiceDb.ts";
import { assertMayAskAbout } from "./assertMayAskAbout.ts";
import { consistencyOf } from "./consistencyOf.ts";
import { pageOf } from "./pageOf.ts";
import { subjectsInTenant } from "./subjectsInTenant.ts";

/**
 * Lists the ids of the resources of a type a subject has a permission on
 * (SpiceDB `LookupResources`), sorted and paged by id. The subject defaults
 * to the caller; another needs `platform.view_access` (`403`), and one of
 * another tenant has none. Unknown types or permissions are `400`.
 */
export async function listAuthorizedResourceIds(
  context: RequestContext,
  input: AuthorizedResourcesInput,
): Promise<IdPage<string>> {
  const { query } = input;
  const named = query["filter[subject]"];
  const subject = named === undefined ? subjectOf(context) : toSubjectReference(named);
  await assertMayAskAbout(context, subject === undefined ? [] : [subject]);
  if (subject === undefined) return { items: [] };
  const consistency = consistencyOf(input.consistency);
  const ids = await askSpiceDb(async () => {
    const [inTenant] = await subjectsInTenant(context, { subjects: [subject], consistency });
    if (inTenant !== true) return [];
    return lookupResources(context, {
      resourceType: query["filter[type]"],
      permission: query["filter[permission]"],
      subject,
      consistency,
    });
  });
  return pageOf({
    items: [...new Set(ids)].toSorted(),
    keyOf: (id) => id,
    size: query["page[size]"] ?? 100,
    after: query["page[after]"],
  });
}
