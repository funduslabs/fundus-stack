import { toHttpError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import type { InvitationIdInput } from "../interfaces/InvitationIdInput.ts";
import { findInvitationById } from "../repositories/findInvitationById.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads one invitation of the organization for a principal with
 * `platform.manage_users` (`403`); a missing invitation is `404`.
 */
export async function readInvitation(context: RequestContext, input: InvitationIdInput): Promise<Invitation> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_users" }));
  const invitation = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findInvitationById(transaction, input),
  });
  if (invitation === undefined) throw toHttpError(notFoundError("The invitation"));
  return invitation;
}
