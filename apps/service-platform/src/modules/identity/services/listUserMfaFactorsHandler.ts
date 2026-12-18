import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { toMfaFactorResource } from "./toMfaFactorResource.ts";
import { listUserMfaFactors } from "./listUserMfaFactors.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { readExistingUser } from "../../../services/readExistingUser.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListUserMfaFactorsRequest } from "../interfaces/ListUserMfaFactorsRequest.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * `GET /organization/users/{id}/mfa`: a page of the user's authenticator
 * apps. Needs `platform.manage_users` (`403`); an unknown user is `404`.
 */
export async function listUserMfaFactorsHandler(
  context: RequestContext,
  input: ListUserMfaFactorsRequest,
): Promise<OperationResult> {
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_users" }));
  orThrowHttpError(await readExistingUser(context, { userId: input.path.id }));
  const page = await listUserMfaFactors(context, { userId: input.path.id, query: input.query });
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((factor) =>
        applySparseFieldsets({ resource: toMfaFactorResource(context, factor), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
