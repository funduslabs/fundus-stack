import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toAuthorizedApplicationResource } from "./toAuthorizedApplicationResource.ts";
import { listUserApplications } from "./listUserApplications.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListUserApplicationsRequest } from "../interfaces/IListUserApplicationsRequest.ts";

/**
 * `GET /organization/users/{userId}/authorized-applications`: a page of the applications
 * the user has authorised.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the page cannot be listed.
 */
export async function listUserApplicationsHandler(
  context: IRequestContext,
  input: IListUserApplicationsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listUserApplications(context, { userId: input.path.userId, query: input.query });
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((authorized) =>
        applySparseFieldsets({ resource: toAuthorizedApplicationResource(context, authorized), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
