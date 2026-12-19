import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IJoinInvitedTeamsArgs } from "../interfaces/IJoinInvitedTeamsArgs.ts";
import { joinTeams } from "./joinTeams.ts";

/**
 * Adds a user who accepted an invitation to the invitation's teams that
 * still exist (`team#member`) and emits `platform.team.member_added` for each, with
 * the user as actor.
 *
 * @param context - The request that accepted the invitation.
 * @param input - The transaction to write in, the new user and the accepted invitation.
 */
export async function joinInvitedTeams(
  context: IRequestContext,
  input: IJoinInvitedTeamsArgs,
): Promise<void> {
  await joinTeams(context, {
    transaction: input.transaction,
    userId: input.user.id,
    teamIds: input.invitation.teams,
    actor: { type: "user", id: input.user.id },
  });
}
