import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import type { InvitationIdInput } from "../interfaces/InvitationIdInput.ts";
import { findInvitationById } from "../repositories/findInvitationById.ts";

/**
 * Reads one invitation of the organization for a principal with
 * `platform.manage_users` (`403`); a missing invitation is `404`.
 *
 * @param context - The context of the request.
 * @param input - The invitation.
 * @returns The invitation, or why it cannot be read.
 */
export async function readInvitation(
  context: RequestContext,
  input: InvitationIdInput,
): Promise<IResult<Invitation, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_users" });
  if (!permitted.isOk) return permitted;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const invitation = await findInvitationById(transaction, input);
      return invitation === undefined ? err(notFoundError("The invitation")) : ok(invitation);
    },
  });
}
