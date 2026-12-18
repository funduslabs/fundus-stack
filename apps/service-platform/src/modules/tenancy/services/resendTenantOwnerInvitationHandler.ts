import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type OperationResult, type RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { toTenantResource } from "./toTenantResource.ts";
import type { ResendTenantOwnerInvitationRequest } from "../interfaces/ResendTenantOwnerInvitationRequest.ts";
import { resendTenantOwnerInvitation } from "./resendTenantOwnerInvitation.ts";

/**
 * `POST /tenants/{id}/resend-owner-invitation`: sends the owner invitation
 * of a tenant again.
 *
 * @param context - The request context.
 * @param input - The path of the request and the steps of directory.
 * @returns The response, or why the invitation could not be sent again.
 */
export async function resendTenantOwnerInvitationHandler(
  context: RequestContext,
  input: ResendTenantOwnerInvitationRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const tenant = await resendTenantOwnerInvitation(context, {
    tenantId: input.path.id,
    directory: input.directory,
  });
  if (!tenant.isOk) return tenant;
  return ok(createResourceResult({ status: 200, resource: toTenantResource(tenant.value) }));
}
