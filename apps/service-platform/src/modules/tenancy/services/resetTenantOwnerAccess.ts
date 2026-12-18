import { attempt, type IResult } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { readTenant } from "../services/readTenant.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import type { OwnerAccessResetInput } from "../interfaces/OwnerAccessResetInput.ts";
import { resetOwnerAccessOfTenant } from "./resetOwnerAccessOfTenant.ts";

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
export async function resetTenantOwnerAccess(
  context: RequestContext,
  input: OwnerAccessResetInput,
): Promise<IResult<Tenant, RequestError>> {
  const tenant = await readTenant(context, input);
  if (!tenant.isOk) return tenant;
  const { id, name, host } = tenant.value;
  const reset = await resetOwnerAccessOfTenant(context, {
    directory: input.directory,
    tenant: tenant.value,
    email: input.email,
    actor: principalActorOf(context),
    resetUserCredentials: input.resetUserCredentials,
  });
  if (!reset.isOk) return reset;
  if (reset.value.kind === "reset") return tenant;
  const { token } = reset.value;
  const sent = await attempt(() =>
    input.directory.sendInvitationMail(context, {
      to: input.email.toLowerCase(),
      organizationName: name,
      host,
      token,
    }),
  );
  if (!sent.isOk) context.logger.error("owner invitation mail failed", { tenantId: id, error: sent.error });
  return tenant;
}
