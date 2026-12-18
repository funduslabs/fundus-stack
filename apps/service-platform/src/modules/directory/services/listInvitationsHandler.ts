import { type IResult, ok } from "@fundusstack/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import { toInvitationResource } from "./toInvitationResource.ts";
import { listInvitations } from "./listInvitations.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListInvitationsRequest } from "../interfaces/ListInvitationsRequest.ts";

/**
 * `GET /organization/invitations`: a page of the organization's invitations.
 */
export async function listInvitationsHandler(
  context: RequestContext,
  input: ListInvitationsRequest,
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
