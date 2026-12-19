import { type IResult, ok } from "@fundusstack/core";
import {
  createResourceResult,
  type IOperationResult,
  parseFieldsets,
  parseInclude,
  type IRequestError,
} from "@fundusstack/server";
import { toInvitationResource } from "./toInvitationResource.ts";
import { readInvitation } from "./readInvitation.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetInvitationRequest } from "../interfaces/IGetInvitationRequest.ts";

/**
 * `GET /organization/invitations/{id}`: one invitation. `include` is
 * checked and accepted; included users follow later.
 */
export async function getInvitationHandler(
  context: IRequestContext,
  input: IGetInvitationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const include = parseInclude({ value: input.query.include, allowed: ["invitedBy", "user"] });
  if (!include.isOk) return include;
  const invitation = await readInvitation(context, { invitationId: input.path.id });
  if (!invitation.isOk) return invitation;
  return ok(
    createResourceResult({
      status: 200,
      resource: toInvitationResource(context, invitation.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
