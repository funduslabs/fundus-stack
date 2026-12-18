import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";
import type { InvitedUser } from "../../../interfaces/InvitedUser.ts";
import { assertTenantChangeable } from "../services/assertTenantChangeable.ts";
import type { ReissueOwnerInvitationInput } from "../interfaces/ReissueOwnerInvitationInput.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Gives the open owner invitation of a tenant a new token and a new expiry
 * (the old link stops working) and emits
 * `platform.tenant.owner_invitation_resent`. Returns the invitation with the
 * token to mail, or `undefined` when the owner accepted it. A tenant that is
 * being deleted is `409`.
 */
export function reissueOwnerInvitationOfTenant(
  context: ApplicationContext,
  input: ReissueOwnerInvitationInput,
): Promise<InvitedUser | undefined> {
  const { tenantId, actor } = input;
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      await assertTenantChangeable(transaction);
      const ownerRoleId = orThrowHttpError(await ownerRoleIdOf(context, { transaction }));
      const reissued = await input.directory.reissueOwnerInvitation(context, { transaction, ownerRoleId });
      if (reissued === undefined) return undefined;
      await emitEvent(transaction, {
        type: "platform.tenant.owner_invitation_resent",
        actor,
        data: { tenantId, invitationId: reissued.invitation.id },
      });
      return reissued;
    },
  });
}
