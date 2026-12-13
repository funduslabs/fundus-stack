import { hashToken } from "../../../shared/crypto/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { oauthError, readClientAuthentication, secretMatches } from "../../identity/index.ts";
import type { Application } from "../interfaces/Application.ts";
import type { ClientRequest } from "../interfaces/ClientRequest.ts";
import { findApplication } from "../repositories/findApplication.ts";

/**
 * Authenticates an application of the host's tenant at the token or
 * revocation endpoint: a public client sends only `client_id`; a
 * confidential one its secret with HTTP Basic or in the body, compared
 * with the stored hash in constant time. Anything else is `401`
 * `invalid_client`. Applications live in tenants, so the operator address knows
 * none.
 */
export async function authenticateClient(
  context: RequestContext,
  input: ClientRequest,
): Promise<Application> {
  const tenant = context.tenant;
  const presented = readClientAuthentication(context, input.body);
  const clientId = presented?.clientId ?? input.body.client_id;
  const application =
    tenant === undefined || clientId === undefined
      ? undefined
      : await withTenantTransaction(context, {
          tenantId: tenant.id,
          work: (transaction) => findApplication(transaction, { applicationId: clientId }),
        });
  if (application === undefined) throw oauthError("invalid_client", "Client authentication failed.");
  const secretHash = application.clientSecretHash;
  const authenticated =
    application.tokenEndpointAuthMethod === "none"
      ? presented === undefined
      : presented !== undefined &&
        secretHash !== null &&
        secretMatches({ presented: hashToken(presented.secret), expected: secretHash });
  if (!authenticated) throw oauthError("invalid_client", "Client authentication failed.");
  return application;
}
