import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toApplicationResource } from "./toApplicationResource.ts";
import { listApplications } from "./listApplications.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListApplicationsRequest } from "../interfaces/IListApplicationsRequest.ts";

/**
 * `GET /organization/applications`: a page of the organization's applications.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the page cannot be listed.
 */
export async function listApplicationsHandler(
  context: IRequestContext,
  input: IListApplicationsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listApplications(context, input.query);
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((application) =>
        applySparseFieldsets({ resource: toApplicationResource(context, application), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
