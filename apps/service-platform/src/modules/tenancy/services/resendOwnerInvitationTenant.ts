import { err, type IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { readTenant } from "../services/readTenant.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { IResendOwnerInvitationTenantArgs } from "../interfaces/IResendOwnerInvitationTenantArgs.ts";
import { reissueOwnerInvitationOfTenant } from "./reissueOwnerInvitationOfTenant.ts";
import { mailOwnerInvitation } from "./mailOwnerInvitation.ts";
import { openMailBatch } from "../../../services/openMailBatch.ts";

/**
 * Sends the owner invitation of a tenant again (operators): the address
 * the tenant was created with gets a new link and a new expiry, and the
 * old link stops working. Emits `platform.tenant.owner_invitation_resent`
 * and mails the owner. A failed mail is logged and blocks nothing; the
 * invitation can be sent again. An unknown tenant is `404`; a tenant whose
 * owner accepted the invitation is `409`, and its owner's access is reset
 * with `resetOwnerAccessTenant` instead.
 *
 * @param context - The request context.
 * @param input - The tenant and the steps of directory.
 * @returns The tenant, or why the invitation could not be sent again.
 */
export async function resendOwnerInvitationTenant(
  context: IRequestContext,
  input: IResendOwnerInvitationTenantArgs,
): Promise<IResult<ITenant, IRequestError>> {
  const tenant = await readTenant(context, input);
  if (!tenant.isOk) return tenant;
  const mails = await openMailBatch(tenant.value.id);
  if (!mails.isOk) return mails;
  const invited = await reissueOwnerInvitationOfTenant(context, {
    directory: input.directory,
    mails: mails.value,
    tenant: tenant.value,
    actor: principalActorOf(context),
  });
  if (!invited.isOk) return invited;
  if (invited.value === undefined) {
    return err({
      code: "conflict",
      detail:
        "The tenant has no open owner invitation: its owner accepted it. Reset the owner's access instead.",
    });
  }
  await mailOwnerInvitation(context, { tenantId: tenant.value.id, mails: mails.value });
  return tenant;
}
