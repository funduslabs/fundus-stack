import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";
import { reissueOwnerInvitation } from "../../directory/index.ts";
import type { InvitedUser } from "../../../interfaces/InvitedUser.ts";
import { assertTenantChangeable } from "../services/assertTenantChangeable.ts";
import type { ReissueOwnerInvitationInput } from "../interfaces/ReissueOwnerInvitationInput.ts";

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
      const ownerRoleId = await ownerRoleIdOf(context, { transaction });
      const reissued = await reissueOwnerInvitation(context, { transaction, ownerRoleId });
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
