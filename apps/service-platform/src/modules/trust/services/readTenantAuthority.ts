import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { findTenantAuthority } from "../repositories/findTenantAuthority.ts";
import { ensureTenantAuthority } from "./ensureTenantAuthority.ts";

/**
 * The certificate of the authority of the request's tenant as PEM, the one
 * a server of the tenant (a customer service or module) trusts for the
 * gateway's client certificates; created at the first use. Never its
 * private key. Needs `platform.view_directory` (else `404` for anyone
 * outside the organization, `403` for a member without it): the
 * certificate is public, whoever configures such a server needs it.
 *
 * @param context - The context of the request, with its tenant and principal.
 * @returns The PEM certificate, or the error of the tenant, permission or creation check.
 */
export async function readTenantAuthority(context: IRequestContext): Promise<IResult<string, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const permitted = await assertTenantPermission(context, { permission: "platform.view_directory" });
  if (!permitted.isOk) return permitted;
  const stored = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findTenantAuthority(transaction),
  });
  if (stored !== undefined) return ok(stored.certificate);
  const authority = await ensureTenantAuthority(context, tenantId);
  return authority.isOk ? ok(authority.value.certificate) : authority;
}
