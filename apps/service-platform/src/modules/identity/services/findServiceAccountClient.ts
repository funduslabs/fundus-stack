import { isUuid } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findServiceAccountById } from "../../../repositories/findServiceAccountById.ts";
import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import type { ClientAuthenticationFields } from "../interfaces/ClientAuthenticationFields.ts";
import { readClientAuthentication } from "./readClientAuthentication.ts";

/**
 * The service account of the host's tenant that a token request names as
 * its client: its `client_id` is the id of the account (`undefined` for any
 * other client, an application or a service of the installation). Service
 * accounts live in tenants, so the operator address knows none.
 */
export async function findServiceAccountClient(
  context: RequestContext,
  body: ClientAuthenticationFields,
): Promise<ServiceAccount | undefined> {
  const tenant = context.tenant;
  const clientId = readClientAuthentication(context, body)?.clientId;
  if (tenant === undefined || clientId === undefined || !isUuid(clientId)) return undefined;
  return withTenantTransaction(context, {
    tenantId: tenant.id,
    work: (transaction) => findServiceAccountById(transaction, { serviceAccountId: clientId }),
  });
}
