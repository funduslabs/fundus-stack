import { type IResult, isUuid, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findServiceAccountById } from "../../../repositories/findServiceAccountById.ts";
import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import type { IClientAuthenticationFields } from "../interfaces/IClientAuthenticationFields.ts";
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
  context: IRequestContext,
  body: IClientAuthenticationFields,
): Promise<IResult<IServiceAccount | undefined, IRequestError>> {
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
