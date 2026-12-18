import { createUuidV7, err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ClientRegistrationRequest } from "../interfaces/ClientRegistrationRequest.ts";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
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
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/** Grants of a registration without `grant_types`. */
const DEFAULT_GRANT_TYPES: readonly string[] = ["authorization_code", "refresh_token"];

/**
 * Open Dynamic Client Registration (RFC 7591): checks the redirect URIs
 * (`invalid_redirect_uri`) and the other metadata (`logo_uri` https,
 * `authorization_code` among the grants, identity scopes only:
 * `invalid_client_metadata`), stores the application as `active`, with
 * the hash of a new client secret for a confidential client, and emits
 * `platform.application.registered`.
 *
 * @param context - The request.
 * @param request - The client metadata.
 * @returns The application with its secret, or why the metadata is refused.
 */
export async function registerApplication(
  context: RequestContext,
  request: ClientRegistrationRequest,
): Promise<IResult<RegisteredApplication, RequestError>> {
  const refusal = metadataProblemOf(context, request);
  if (refusal !== undefined) return err(refusal);
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const grantTypes = request.grant_types ?? DEFAULT_GRANT_TYPES;
  const method = request.token_endpoint_auth_method ?? "none";
  const usesKeys = method === "private_key_jwt";
  const secret = method !== "client_secret_basic" ? undefined : `fcs_${createOpaqueToken()}`;
  const application = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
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
      if (!created.isOk) return created;
      await emitEvent(transaction, {
        type: "platform.application.registered",
        actor: principalActorOf(context),
        data: { applicationId: created.value.id },
      });
      return created;
    },
  });
  if (!application.isOk) return application;
  return ok({ application: application.value, ...(secret === undefined ? {} : { secret }) });
}

/** What is wrong with the client metadata, as its OAuth error; `undefined` when nothing is. */
function metadataProblemOf(
  context: RequestContext,
  request: ClientRegistrationRequest,
): RequestError | undefined {
  for (const uri of request.redirect_uris) {
    const problem = redirectUriProblemOf(uri);
    if (problem !== undefined) return oauthError("invalid_redirect_uri", problem);
  }
  if (request.logo_uri !== undefined && !request.logo_uri.startsWith("https://")) {
    return oauthError("invalid_client_metadata", "logo_uri must be an https URL.");
  }
  if (!(request.grant_types ?? DEFAULT_GRANT_TYPES).includes("authorization_code")) {
    return oauthError("invalid_client_metadata", "grant_types must contain authorization_code.");
  }
  if (claimsOfScope(request.scope) === undefined) {
    return oauthError(
      "invalid_client_metadata",
      "scope may only contain openid, profile, email and offline_access.",
    );
  }
  const problem =
    request.token_endpoint_auth_method === "private_key_jwt"
      ? clientKeysProblemOf({ request, rules: usePlatformConfig().oauth.jwksUri })
      : undefined;
  return problem === undefined ? undefined : oauthError("invalid_client_metadata", problem);
}
