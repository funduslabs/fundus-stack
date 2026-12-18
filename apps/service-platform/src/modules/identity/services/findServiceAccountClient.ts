import { type IResult, isUuid, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { findServiceAccountById } from "../../../repositories/findServiceAccountById.ts";
import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import type { ClientAuthenticationFields } from "../interfaces/ClientAuthenticationFields.ts";
import { readClientAuthentication } from "./readClientAuthentication.ts";

/**
 * The service account of the host's tenant that a token request names as
 * its client: its `client_id` is the id of the account (`undefined` for any
 * other client, an application or a service of the installation). Service
 * accounts live in tenants, so the operator address knows none.
 *
 * @param context - The request.
 * @param body - The form body.
 * @returns The service account or `undefined`, or `invalid_client` for a broken client authentication.
 */
export async function findServiceAccountClient(
  context: RequestContext,
  body: ClientAuthenticationFields,
): Promise<IResult<ServiceAccount | undefined, IRequestError>> {
  const tenant = context.tenant;
  const presented = readClientAuthentication(context, body);
  if (!presented.isOk) return presented;
  const clientId = presented.value?.clientId;
  if (tenant === undefined || clientId === undefined || !isUuid(clientId)) return ok(undefined);
  return ok(
    await withTenantTransaction(context, {
      tenantId: tenant.id,
      work: (transaction) => findServiceAccountById(transaction, { serviceAccountId: clientId }),
    }),
  );
}
