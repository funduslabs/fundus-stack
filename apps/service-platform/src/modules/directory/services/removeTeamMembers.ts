import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IRemoveTeamMembersArgs } from "../interfaces/IRemoveTeamMembersArgs.ts";
import { toTeamMemberReference } from "./toTeamMemberReference.ts";
import { dropTeamMembers } from "./dropTeamMembers.ts";
import { loadManageableTeam } from "./loadManageableTeam.ts";

/**
 * Removes members from a team (`team#member` in SpiceDB) and emits one
 * `platform.team.member_removed` per removed member; others are ignored. Needs
 * `platform.manage_teams` (`403`); a missing team is `404`.
 *
 * @param context - The context of the request.
 * @param input - The team and the linkage document.
 * @returns Nothing, or why the members were not removed.
 */
export async function removeTeamMembers(
  context: IRequestContext,
  input: IRemoveTeamMembersArgs,
): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const removal = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const team = await loadManageableTeam(context, { transaction, teamId: input.teamId });
      if (!team.isOk) return team;
      const teamId = team.value.id;
      const members = (input.document.data ?? [])
        .map((identifier) => toTeamMemberReference(identifier))
        .filter((reference) => reference !== undefined);
      await dropTeamMembers(context, transaction, { teamId, members });
      return ok(undefined);
    },
  });
  if (removal.isOk) await applyQueuedRelationships(context, { tenantId });
  return removal;
}
