import { createResourceResult, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { toTenantResource } from "../mappers/toTenantResource.ts";
import type { ResendTenantOwnerInvitationRequest } from "../interfaces/ResendTenantOwnerInvitationRequest.ts";
import { resendTenantOwnerInvitation } from "../services/resendTenantOwnerInvitation.ts";

/**
 * `POST /tenants/{id}/resend-owner-invitation`: sends the owner invitation
 * of a tenant again.
 */
export async function resendTenantOwnerInvitationHandler(
  context: RequestContext,
  input: ResendTenantOwnerInvitationRequest,
): Promise<OperationResult> {
  const tenant = await resendTenantOwnerInvitation(context, {
    tenantId: input.path.id,
    directory: input.directory,
  });
  return createResourceResult({ status: 200, resource: toTenantResource(tenant) });
}
