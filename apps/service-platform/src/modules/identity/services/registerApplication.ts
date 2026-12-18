import { toHttpError } from "@fundusstack/server";
import { createUuidV7 } from "@fundusstack/core";
import type { ClientRegistrationRequest } from "../interfaces/ClientRegistrationRequest.ts";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import type { RegisteredApplication } from "../interfaces/RegisteredApplication.ts";
import { claimsOfScope } from "./claimsOfScope.ts";
import { clientKeysProblemOf } from "./clientKeysProblemOf.ts";
import { redirectUriProblemOf } from "./redirectUriProblemOf.ts";
import { insertApplication } from "../repositories/insertApplication.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/** Grants of a registration without `grant_types`. */
const DEFAULT_GRANT_TYPES: readonly string[] = ["authorization_code", "refresh_token"];

/**
 * Open Dynamic Client Registration (RFC 7591): checks the redirect URIs
 * (`invalid_redirect_uri`) and the other metadata (`logo_uri` https,
 * `authorization_code` among the grants, identity scopes only:
 * `invalid_client_metadata`), stores the application as `active`, with
 * the hash of a new client secret for a confidential client, and emits
 * `platform.application.registered`.
 */
export async function registerApplication(
  context: RequestContext,
  request: ClientRegistrationRequest,
): Promise<RegisteredApplication> {
  for (const uri of request.redirect_uris) {
    const problem = redirectUriProblemOf(uri);
    if (problem !== undefined) throw toHttpError(oauthError("invalid_redirect_uri", problem));
  }
  const grantTypes = request.grant_types ?? DEFAULT_GRANT_TYPES;
  if (request.logo_uri !== undefined && !request.logo_uri.startsWith("https://")) {
    throw toHttpError(oauthError("invalid_client_metadata", "logo_uri must be an https URL."));
  }
  if (!grantTypes.includes("authorization_code")) {
    throw toHttpError(oauthError("invalid_client_metadata", "grant_types must contain authorization_code."));
  }
  if (claimsOfScope(request.scope) === undefined) {
    throw toHttpError(
      oauthError(
        "invalid_client_metadata",
        "scope may only contain openid, profile, email and offline_access.",
      ),
    );
  }
  const method = request.token_endpoint_auth_method ?? "none";
  const usesKeys = method === "private_key_jwt";
  const problem = usesKeys
    ? clientKeysProblemOf({ request, rules: context.config.oauth.jwksUri })
    : undefined;
  if (problem !== undefined) throw toHttpError(oauthError("invalid_client_metadata", problem));
  const secret = method !== "client_secret_basic" ? undefined : `fcs_${createOpaqueToken()}`;
  const application = await withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: async (transaction) => {
      const created = await insertApplication(transaction, {
        id: createUuidV7(),
        clientName: request.client_name,
        clientUri: request.client_uri ?? null,
        logoUri: request.logo_uri ?? null,
        redirectUris: request.redirect_uris,
        grantTypes: [...new Set(grantTypes)],
        tokenEndpointAuthMethod: method,
        jwks: usesKeys ? (request.jwks ?? null) : null,
        jwksUri: usesKeys ? (request.jwks_uri ?? null) : null,
        scope: request.scope ?? null,
        clientSecretHash: secret === undefined ? null : hashToken(secret),
        softwareId: request.software_id ?? null,
        softwareVersion: request.software_version ?? null,
      });
      await emitEvent(transaction, {
        type: "platform.application.registered",
        actor: principalActorOf(context),
        data: { applicationId: created.id },
      });
      return created;
    },
  });
  return { application, ...(secret === undefined ? {} : { secret }) };
}
