import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";
import type { IInvitedUser } from "../../../interfaces/IInvitedUser.ts";
import { assertTenantChangeable } from "../services/assertTenantChangeable.ts";
import { queueInvitationMail } from "../../../services/queueInvitationMail.ts";
import type { IReissueOwnerInvitationOfTenantArgs } from "../interfaces/IReissueOwnerInvitationOfTenantArgs.ts";

/**
 * Gives the open owner invitation of a tenant a new token and a new expiry
 * (the old link stops working), queues its mail, which replaces a waiting
 * one with the old link, and emits
 * `platform.tenant.owner_invitation_resent`. A tenant that is being deleted
 * is `409`.
 *
 * @param context - The logger and span of the work.
 * @param input - The tenant, the actor and the steps of directory.
 * @returns The invitation with the token to mail, `undefined` when the owner
 * accepted it, or why it could not be reissued.
 */
export function reissueOwnerInvitationOfTenant(
  context: IWorkContext,
  input: IReissueOwnerInvitationOfTenantArgs,
): Promise<IResult<IInvitedUser | undefined, IRequestError>> {
  const { actor } = input;
  const { id: tenantId, name: organizationName, host, defaultLocale: language } = input.tenant;
  return runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<IInvitedUser | undefined, IRequestError>> => {
      const changeable = await assertTenantChangeable(transaction);
      if (!changeable.isOk) return changeable;
      const ownerRoleId = await ownerRoleIdOf(context, { transaction });
      if (!ownerRoleId.isOk) return ownerRoleId;
      const reissued = await input.directory.reissueOwnerInvitation({
        transaction,
        ownerRoleId: ownerRoleId.value,
      });
      if (!reissued.isOk || reissued.value === undefined) return reissued;
      const queued = await queueInvitationMail(transaction, {
        mails: input.mails,
        ...reissued.value,
        language,
        organizationName,
        host,
      });
      if (!queued.isOk) return queued;
      await emitEvent(transaction, {
        type: "platform.tenant.owner_invitation_resent",
        actor,
        data: { tenantId, invitationId: reissued.value.invitation.id },
      });
      return reissued;
    },
  });
}
