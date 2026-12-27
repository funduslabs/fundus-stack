import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toInvitationResource } from "./toInvitationResource.ts";
import { listInvitations } from "./listInvitations.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListInvitationsRequest } from "../interfaces/IListInvitationsRequest.ts";

/**
 * `GET /organization/invitations`: a page of the organization's invitations.
 *
 * @param context - The request, with the caller, its tenant and the URL the page links build on.
 * @param input - The filter, sort, page and `fields` parameters.
 * @returns The `200` answer with the page, or why the query was refused.
 */
export async function listInvitationsHandler(
  context: IRequestContext,
  input: IListInvitationsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const page = await listInvitations(context, input.query);
  if (!page.isOk) return page;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.value.rows.map((invitation) =>
        applySparseFieldsets({ resource: toInvitationResource(context, invitation), fieldsets }),
      ),
      url: context.url,
      ...(page.value.nextCursor === undefined ? {} : { nextCursor: page.value.nextCursor }),
      ...(page.value.previousCursor === undefined ? {} : { previousCursor: page.value.previousCursor }),
    }),
  });
}
