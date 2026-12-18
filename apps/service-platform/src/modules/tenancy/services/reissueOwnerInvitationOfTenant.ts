import type { IResult } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";
import type { InvitedUser } from "../../../interfaces/InvitedUser.ts";
import { assertTenantChangeable } from "../services/assertTenantChangeable.ts";
import type { ReissueOwnerInvitationInput } from "../interfaces/ReissueOwnerInvitationInput.ts";

/**
 * Gives the open owner invitation of a tenant a new token and a new expiry
 * (the old link stops working) and emits
 * `platform.tenant.owner_invitation_resent`. A tenant that is being deleted
 * is `409`.
 *
 * @param context - The application context.
 * @param input - The tenant, the actor and the steps of directory.
 * @returns The invitation with the token to mail, `undefined` when the owner
 * accepted it, or why it could not be reissued.
 */
export function reissueOwnerInvitationOfTenant(
  context: ApplicationContext,
  input: ReissueOwnerInvitationInput,
): Promise<IResult<InvitedUser | undefined, RequestError>> {
  const { tenantId, actor } = input;
  return runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<InvitedUser | undefined, RequestError>> => {
      const changeable = await assertTenantChangeable(transaction);
      if (!changeable.isOk) return changeable;
      const ownerRoleId = await ownerRoleIdOf(context, { transaction });
      if (!ownerRoleId.isOk) return ownerRoleId;
      const reissued = await input.directory.reissueOwnerInvitation(context, {
        transaction,
        ownerRoleId: ownerRoleId.value,
      });
      if (!reissued.isOk || reissued.value === undefined) return reissued;
      await emitEvent(transaction, {
        type: "platform.tenant.owner_invitation_resent",
        actor,
        data: { tenantId, invitationId: reissued.value.invitation.id },
      });
      return reissued;
    },
  });
}
