import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { findTenantAuthority } from "../repositories/findTenantAuthority.ts";
import { ensureTenantAuthority } from "./ensureTenantAuthority.ts";

/**
 * The certificate of the authority of the request's tenant as PEM, the one
 * a server of the tenant (a customer service or module) trusts for the
 * gateway's client certificates; created at the first use. Never its
 * private key. Needs `platform.view_directory` (else `404` for anyone
 * outside the organization, `403` for a member without it): the
 * certificate is public, whoever configures such a server needs it.
 */
export async function readTenantAuthority(context: RequestContext): Promise<string> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.view_directory" });
  const stored = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findTenantAuthority(transaction),
  });
  return stored?.certificate ?? (await ensureTenantAuthority(context, tenantId)).certificate;
}
