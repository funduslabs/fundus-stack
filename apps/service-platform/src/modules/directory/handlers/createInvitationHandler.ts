import { createResourceResult } from "@fundusstack/server";
import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toInvitationResource } from "../mappers/toInvitationResource.ts";
import { createInvitation } from "../services/createInvitation.ts";

/**
 * `POST /organization/invitations`: invites someone by email.
 */
export const createInvitationHandler: OperationHandler<"createInvitation"> = async (context, input) => {
  const invitation = await createInvitation(context, { document: input.body });
  return createResourceResult({ status: 201, resource: toInvitationResource(context, invitation) });
};
