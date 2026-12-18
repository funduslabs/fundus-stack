import type { ListPage } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListedSubjectResourcesInput } from "../interfaces/ListedSubjectResourcesInput.ts";
import { toSubjectReference } from "./toSubjectReference.ts";
import { pageAuthorizedResourceIds } from "./pageAuthorizedResourceIds.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the resources any subject of the tenant has a permission on
 * (`pageAuthorizedResourceIds`). It needs `platform.check_access` (`403`
 * `permission_missing`).
 */
export async function listSubjectResourceIds(
  context: RequestContext,
  input: ListedSubjectResourcesInput,
): Promise<ListPage<string>> {
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.check_access" }));
  return pageAuthorizedResourceIds(context, {
    ...input,
    subject: toSubjectReference(input.query["filter[subject]"]),
  });
}
