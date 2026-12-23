import type { IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { readTenant } from "../services/readTenant.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { IResetOwnerAccessTenantArgs } from "../interfaces/IResetOwnerAccessTenantArgs.ts";
import { resetOwnerAccessOfTenant } from "./resetOwnerAccessOfTenant.ts";
import { mailOwnerInvitation } from "./mailOwnerInvitation.ts";
import { openMailBatch } from "../../../services/openMailBatch.ts";

/**
 * The operator's break-glass reset (`resetOwnerAccessOfTenant`) for a
 * tenant whose owners can no longer sign in, with the operator as `actor`
 * and without the operator's free-text reason in the event. A failed
 * invitation mail is logged; resetting again sends a new link. An unknown
 * tenant is `404`.
 *
 * @param context - The request context.
 * @param input - The tenant, the address and the steps of the other modules.
 * @returns The tenant, or why the reset is refused.
 */
export async function resetOwnerAccessTenant(
  context: IRequestContext,
  input: IResetOwnerAccessTenantArgs,
): Promise<IResult<ITenant, IRequestError>> {
  const tenant = await readTenant(context, input);
  if (!tenant.isOk) return tenant;
  const mails = await openMailBatch(tenant.value.id);
  if (!mails.isOk) return mails;
  const reset = await resetOwnerAccessOfTenant(context, {
    directory: input.directory,
    mails: mails.value,
    tenant: tenant.value,
    email: input.email,
    actor: principalActorOf(context),
    resetUserCredentials: input.resetUserCredentials,
  });
  if (!reset.isOk) return reset;
  if (reset.value.kind === "reset") return tenant;
  await mailOwnerInvitation(context, { tenantId: tenant.value.id, mails: mails.value });
  return tenant;
}
