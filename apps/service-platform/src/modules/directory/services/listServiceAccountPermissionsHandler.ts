import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createCollectionDocument,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toAssignedIdentifier } from "../../../services/toAssignedIdentifier.ts";
import { readHolderAssignments } from "./readHolderAssignments.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListServiceAccountPermissionsRequest } from "../interfaces/IListServiceAccountPermissionsRequest.ts";

/**
 * `GET /organization/service-accounts/{id}/relationships/permissions`: the permissions of a service account (linkage, direct assignments only), paged.
 *
 * @param context - The request, with the caller, its tenant and the URL the page links build on.
 * @param input - The id of the service account and the page parameters.
 * @returns The `200` answer with the page, or why it cannot be read.
 */
export async function listServiceAccountPermissionsHandler(
  context: IRequestContext,
  input: IListServiceAccountPermissionsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const page = await readHolderAssignments(context, {
    holder: { type: "service_account", id: input.path.id },
    kind: "permission",
    query: input.query,
  });
  if (!page.isOk) return page;
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.value.rows.map((assignment) => toAssignedIdentifier(assignment)),
      url: context.url,
      ...(page.value.nextCursor === undefined ? {} : { nextCursor: page.value.nextCursor }),
      ...(page.value.previousCursor === undefined ? {} : { previousCursor: page.value.previousCursor }),
    }),
  });
}
