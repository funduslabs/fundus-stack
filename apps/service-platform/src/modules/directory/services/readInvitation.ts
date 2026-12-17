import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import type { InvitationIdInput } from "../interfaces/InvitationIdInput.ts";
import { findInvitationById } from "../repositories/findInvitationById.ts";

/**
 * Reads one invitation of the organization for a principal with
 * `platform.manage_users` (`403`); a missing invitation is `404`.
 */
export async function readInvitation(context: RequestContext, input: InvitationIdInput): Promise<Invitation> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.manage_users" });
  const invitation = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findInvitationById(transaction, input),
  });
  if (invitation === undefined) throw notFoundError("The invitation");
  return invitation;
}
