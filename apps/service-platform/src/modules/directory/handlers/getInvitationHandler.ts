import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { parseInclude } from "../../../http/jsonApi/parseInclude.ts";
import { toInvitationResource } from "../mappers/toInvitationResource.ts";
import { readInvitation } from "../services/readInvitation.ts";

/**
 * `GET /organization/invitations/{id}`: one invitation. `include` is
 * checked and accepted; included users follow later.
 */
export const getInvitationHandler: OperationHandler<"getInvitation"> = async (context, input) => {
  parseInclude({ value: input.query.include, allowed: ["invitedBy", "user"] });
  return createResourceResult({
    status: 200,
    resource: toInvitationResource(context, await readInvitation(context, { invitationId: input.path.id })),
    fieldsets: parseFieldsets(input.query),
  });
};
