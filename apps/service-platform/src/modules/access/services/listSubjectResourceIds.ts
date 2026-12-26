import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IListPage, IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListSubjectResourceIdsArgs } from "../interfaces/IListSubjectResourceIdsArgs.ts";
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
  context: IRequestContext,
  input: IListSubjectResourceIdsArgs,
): Promise<IResult<IListPage<string>, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.check_access" });
  if (!permitted.isOk) return permitted;
  return pageAuthorizedResourceIds(context, {
    ...input,
    subject: toSubjectReference(input.query["filter[subject]"]),
  });
}
