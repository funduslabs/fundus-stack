import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { toTenantResource } from "./toTenantResource.ts";
import type { IResendOwnerInvitationTenantRequest } from "../interfaces/IResendOwnerInvitationTenantRequest.ts";
import { resendOwnerInvitationTenant } from "./resendOwnerInvitationTenant.ts";

/**
 * `POST /tenants/{id}/resend-owner-invitation`: sends the owner invitation
 * of a tenant again.
 *
 * @param context - The request context.
 * @param input - The path of the request and the steps of directory.
 * @returns The response, or why the invitation could not be sent again.
 */
export async function resendOwnerInvitationTenantHandler(
  context: IRequestContext,
  input: IResendOwnerInvitationTenantRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = await resendOwnerInvitationTenant(context, {
    tenantId: input.path.id,
    directory: input.directory,
  });
  if (!tenant.isOk) return tenant;
  return ok(createResourceResult({ status: 200, resource: toTenantResource(tenant.value) }));
}
