import type { IResult } from "@fundusstack/core";
import type { IListPage, IRequestError } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListedSubjectResourcesInput } from "../interfaces/ListedSubjectResourcesInput.ts";
import { toSubjectReference } from "./toSubjectReference.ts";
import { pageAuthorizedResourceIds } from "./pageAuthorizedResourceIds.ts";

/**
 * Lists the resources any subject of the tenant has a permission on
 * (`pageAuthorizedResourceIds`). It needs `platform.check_access` (`403`
 * `permission_missing`).
 *
 * @param context - The request.
 * @param input - The query and the `Fundus-Consistency` of the request.
 * @returns The page of ids, or why it could not be read.
 */
export async function listSubjectResourceIds(
  context: RequestContext,
  input: ListedSubjectResourcesInput,
): Promise<IResult<IListPage<string>, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.check_access" });
  if (!permitted.isOk) return permitted;
  return pageAuthorizedResourceIds(context, {
    ...input,
    subject: toSubjectReference(input.query["filter[subject]"]),
  });
}
