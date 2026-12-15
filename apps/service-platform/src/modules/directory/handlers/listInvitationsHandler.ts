import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { toInvitationResource } from "../mappers/toInvitationResource.ts";
import { listInvitations } from "../services/listInvitations.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListInvitationsRequest } from "../interfaces/ListInvitationsRequest.ts";

/**
 * `GET /organization/invitations`: a page of the organization's invitations.
 */
export async function listInvitationsHandler(
  context: RequestContext,
  input: ListInvitationsRequest,
): Promise<OperationResult> {
  const page = await listInvitations(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((invitation) =>
        applySparseFieldsets({ resource: toInvitationResource(context, invitation), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
