import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IClientRegistrationRequest } from "../interfaces/IClientRegistrationRequest.ts";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import type { IRegisteredApplication } from "../interfaces/IRegisteredApplication.ts";
import type { IApplicationGrantType } from "../interfaces/IApplicationGrantType.ts";
import type { INewApplication } from "../interfaces/INewApplication.ts";
import { claimsOfScope } from "./claimsOfScope.ts";
import { clientKeysProblemOf } from "./clientKeysProblemOf.ts";
import { redirectUriProblemOf } from "./redirectUriProblemOf.ts";
import { insertApplication } from "../repositories/insertApplication.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/** Grants of a registration without `grant_types`. */
const DEFAULT_GRANT_TYPES: readonly IApplicationGrantType[] = [
  "authorization_code",
  "refresh_token",
] as const;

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
  context: IRequestContext,
  request: IClientRegistrationRequest,
): Promise<IResult<IRegisteredApplication, IRequestError>> {
  const refusal = metadataProblemOf(request);
  if (refusal !== undefined) return err(refusal);
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const method = request.token_endpoint_auth_method ?? "none";
  const secret = method !== "client_secret_basic" ? undefined : `fcs_${createOpaqueToken()}`;
  const application = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const created = await insertApplication(transaction, newApplicationOf(request, secret));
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

/** The application to store for the client metadata, with the hash of its secret, if any. */
function newApplicationOf(request: IClientRegistrationRequest, secret: string | undefined): INewApplication {
  const method = request.token_endpoint_auth_method ?? "none";
  const isUsingKeys = method === "private_key_jwt";
  return {
    id: createUuidV7(),
    clientName: request.client_name,
    redirectUris: request.redirect_uris,
    grantTypes: [...new Set(request.grant_types ?? DEFAULT_GRANT_TYPES)],
    tokenEndpointAuthMethod: method,
    jwks: isUsingKeys ? (request.jwks ?? null) : null,
    jwksUri: isUsingKeys ? (request.jwks_uri ?? null) : null,
    clientSecretHash: secret === undefined ? null : hashToken(secret),
    ...descriptiveMetadataOf(request),
  };
}

/** The metadata that only describes the application; `null` where the registration has none. */
function descriptiveMetadataOf(
  request: IClientRegistrationRequest,
): Pick<INewApplication, "clientUri" | "logoUri" | "scope" | "softwareId" | "softwareVersion"> {
  return {
    clientUri: request.client_uri ?? null,
    logoUri: request.logo_uri ?? null,
    scope: request.scope ?? null,
    softwareId: request.software_id ?? null,
    softwareVersion: request.software_version ?? null,
  };
}

/** What is wrong with the client metadata, as its OAuth error; `undefined` when nothing is. */
function metadataProblemOf(request: IClientRegistrationRequest): IRequestError | undefined {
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
