import { applySparseFieldsets, createCollectionDocument, parseFieldsets } from "@fundusstack/server";
import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toInvitationResource } from "../mappers/toInvitationResource.ts";
import { listInvitations } from "../services/listInvitations.ts";

/**
 * `GET /organization/invitations`: a page of the organization's invitations.
 */
export const listInvitationsHandler: OperationHandler<"listInvitations"> = async (context, input) => {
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
};
