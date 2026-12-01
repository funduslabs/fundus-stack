import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { removeTeamMembers } from "../services/removeTeamMembers.ts";

/**
 * `DELETE /organization/teams/{id}/relationships/members`: removes members.
 */
export const removeTeamMembersHandler: OperationHandler<"removeTeamMembers"> = async (context, input) => {
  await removeTeamMembers(context, { teamId: input.path.id, document: input.body });
  return { status: 204 };
};
