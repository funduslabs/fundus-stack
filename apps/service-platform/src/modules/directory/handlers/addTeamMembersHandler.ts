import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { addTeamMembers } from "../services/addTeamMembers.ts";

/**
 * `POST /organization/teams/{id}/relationships/members`: adds members.
 */
export const addTeamMembersHandler: OperationHandler<"addTeamMembers"> = async (context, input) => {
  await addTeamMembers(context, { teamId: input.path.id, document: input.body });
  return { status: 204 };
};
