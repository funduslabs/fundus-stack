import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IAddTeamMembersArgs } from "../interfaces/IAddTeamMembersArgs.ts";
import { listAncestorTeamIds } from "../repositories/listAncestorTeamIds.ts";
import { loadManageableTeam } from "./loadManageableTeam.ts";
import { resolveNewTeamMembers } from "./resolveNewTeamMembers.ts";
import { storeTeamMembers } from "./storeTeamMembers.ts";

/**
 * Adds users to a team (`team#member` in SpiceDB) and emits one
 * `platform.team.member_added` per new member; members already in the team stay.
 * Needs `platform.manage_teams`
 * (`403`); a missing team is `404`; the caller must hold everything the
 * team confers on its members, its own and its ancestors' assignments with
 * `shouldIncludeSubteams` (`403` `permission_not_held`); a member that is not a
 * user of the organization is `422`.
 *
 * @param context - The context of the request.
 * @param input - The team, the linkage document and the writes of access.
 * @returns Nothing, or why the members were not added.
 */
export async function addTeamMembers(
  context: IRequestContext,
  input: IAddTeamMembersArgs,
): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const added = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const team = await loadManageableTeam(context, { transaction, teamId: input.teamId });
      if (!team.isOk) return team;
      // A new member gets what the team confers: nobody gives more than they hold.
      const teamId = team.value.id;
      const ancestorIds = await listAncestorTeamIds(transaction, { teamId });
      const held = await input.access.assertTeamAccessHeld(context, { transaction, teamId, ancestorIds });
      if (!held.isOk) return held;
      const members = await resolveNewTeamMembers(context, { transaction, document: input.document });
      if (!members.isOk) return members;
      await storeTeamMembers(context, transaction, { teamId, members: members.value });
      return ok(undefined);
    },
  });
  if (added.isOk) await applyQueuedRelationships(context, { tenantId });
  return added;
}
