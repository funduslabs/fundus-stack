import { hasTenantPermission, notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Invitation } from "../interfaces/Invitation.ts";
import type { InvitationIdInput } from "../interfaces/InvitationIdInput.ts";
import { findInvitationById } from "../repositories/findInvitationById.ts";

/**
 * Reads one invitation of the organization for a principal with
 * `platform.manage_users`; a missing or denied invitation is `404`.
 */
export async function readInvitation(context: RequestContext, input: InvitationIdInput): Promise<Invitation> {
  const tenantId = requestTenantOf(context).id;
  if (!(await hasTenantPermission(context, { permission: "platform.manage_users" }))) {
    throw notFoundError("The invitation");
  }
  const invitation = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findInvitationById(transaction, input),
  });
  if (invitation === undefined) throw notFoundError("The invitation");
  return invitation;
}
