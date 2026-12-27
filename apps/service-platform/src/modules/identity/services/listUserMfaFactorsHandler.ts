import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toMfaFactorResource } from "./toMfaFactorResource.ts";
import { listUserMfaFactors } from "./listUserMfaFactors.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { readExistingUser } from "../../../services/readExistingUser.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListUserMfaFactorsRequest } from "../interfaces/IListUserMfaFactorsRequest.ts";

/**
 * `GET /organization/users/{userId}/mfa-factors`: a page of the user's authenticator
 * apps. Needs `platform.manage_users` (`403`); an unknown user is `404`.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the page cannot be read.
 */
export async function listUserMfaFactorsHandler(
  context: IRequestContext,
  input: IListUserMfaFactorsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_users" });
  if (!permitted.isOk) return permitted;
  const user = await readExistingUser(context, { userId: input.path.userId });
  if (!user.isOk) return user;
  const page = await listUserMfaFactors(context, { userId: input.path.userId, query: input.query });
  if (!page.isOk) return page;
  const { rows, nextCursor, previousCursor } = page.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: rows.map((factor) =>
        applySparseFieldsets({ resource: toMfaFactorResource(context, factor), fieldsets }),
      ),
      url: context.url,
      ...(nextCursor === undefined ? {} : { nextCursor }),
      ...(previousCursor === undefined ? {} : { previousCursor }),
    }),
  });
}
