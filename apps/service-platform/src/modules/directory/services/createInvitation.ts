import { toHttpError } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import { permissionNotHeldError } from "../../../errors/permissionNotHeldError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { CreateInvitationInput } from "../interfaces/CreateInvitationInput.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import type { InvitationChange } from "../interfaces/InvitationChange.ts";
import { findOpenInvitationByEmail } from "../repositories/findOpenInvitationByEmail.ts";
import { findTeamIds } from "../repositories/findTeamIds.ts";
import { findUserByEmail } from "../../../repositories/findUserByEmail.ts";
import { invitationRefusalError } from "./invitationRefusalError.ts";
import { inviteUser } from "./inviteUser.ts";
import { mailInvitation } from "./mailInvitation.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Invites an address to the organization with the roles it is given and
 * the teams it joins on acceptance, emits `platform.user.invited` and mails the
 * link after the commit. Needs `platform.manage_users` (`403`); roles
 * also need `platform.manage_access` and every permission they confer,
 * teams `platform.manage_teams` (`403` `permission_not_held`). An address
 * with a user or a pending invitation is `409`; unknown teams or roles are
 * `422`.
 */
export async function createInvitation(
  context: RequestContext,
  input: CreateInvitationInput,
): Promise<Invitation> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_users" }));
  const { attributes, relationships } = input.document.data;
  const email = attributes.email.toLowerCase();
  const teams = (relationships?.teams?.data ?? []).map((team) => team.id);
  if (
    teams.length > 0 &&
    !orThrowHttpError(await hasTenantPermission(context, { permission: "platform.manage_teams" }))
  ) {
    throw toHttpError(permissionNotHeldError("Inviting into teams needs platform.manage_teams."));
  }
  const change = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<InvitationChange> => {
      if ((await findUserByEmail(transaction, { email })) !== undefined) return { kind: "already_member" };
      if ((await findOpenInvitationByEmail(transaction, { email })) !== undefined) {
        return { kind: "already_invited" };
      }
      const roles = await input.access.checkInvitationRoles(context, {
        transaction,
        entries: relationships?.roles?.data ?? [],
      });
      const existing = new Set(await findTeamIds(transaction, { teamIds: teams }));
      const unknown = teams.findIndex((id) => !existing.has(id));
      if (unknown !== -1) return { kind: "unknown_team", index: unknown };
      const invited = await inviteUser(context, {
        transaction,
        email,
        roles,
        teams,
        invitedBy: context.principal?.id ?? null,
      });
      await emitEvent(transaction, {
        type: "platform.user.invited",
        actor: principalActorOf(context),
        data: { invitationId: invited.invitation.id },
      });
      return { kind: "done", ...invited };
    },
  });
  if (change.kind !== "done") throw invitationRefusalError(change);
  await mailInvitation(context, change);
  return change.invitation;
}
