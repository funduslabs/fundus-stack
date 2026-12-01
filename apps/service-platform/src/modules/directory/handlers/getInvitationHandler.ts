import {
  createResourceResult,
  parseFieldsets,
  parseInclude,
  type OperationResult,
} from "@fundusstack/server";
import { toInvitationResource } from "../mappers/toInvitationResource.ts";
import { readInvitation } from "../services/readInvitation.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetInvitationRequest } from "../interfaces/GetInvitationRequest.ts";

/**
 * `GET /organization/invitations/{id}`: one invitation. `include` is
 * checked and accepted; included users follow later.
 */
export async function getInvitationHandler(
  context: RequestContext,
  input: GetInvitationRequest,
): Promise<OperationResult> {
  parseInclude({ value: input.query.include, allowed: ["invitedBy", "user"] });
  return createResourceResult({
    status: 200,
    resource: toInvitationResource(context, await readInvitation(context, { invitationId: input.path.id })),
    fieldsets: parseFieldsets(input.query),
  });
}
