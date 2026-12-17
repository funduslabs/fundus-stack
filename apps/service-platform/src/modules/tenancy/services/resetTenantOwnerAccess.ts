import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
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
 */
export async function resetTenantOwnerAccess(
  context: RequestContext,
  input: OwnerAccessResetInput,
): Promise<Tenant> {
  const tenant = await readTenant(context, input);
  const reset = await resetOwnerAccessOfTenant(context, {
    directory: input.directory,
    tenant,
    email: input.email,
    actor: principalActorOf(context),
    resetUserCredentials: input.resetUserCredentials,
  });
  if (reset.kind === "invited") {
    await input.directory
      .sendInvitationMail(context, {
        to: input.email.toLowerCase(),
        organizationName: tenant.name,
        host: tenant.host,
        token: reset.token,
      })
      .catch((error: unknown) => {
        context.logger.error("owner invitation mail failed", {
          tenantId: tenant.id,
          error,
        });
      });
  }
  return tenant;
}
