import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { INSTALLATION_RESOURCE } from "../../../constants/INSTALLATION_RESOURCE.ts";
import { PLATFORM_SLUG } from "../../../constants/PLATFORM_SLUG.ts";
import { SERVICE_JWT_SECONDS } from "../../../constants/SERVICE_JWT_SECONDS.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { internalError } from "../../../services/internalError.ts";
import { operatorIssuerOf } from "../../../services/operatorIssuerOf.ts";
import { signServiceJwt } from "../../../services/signServiceJwt.ts";
import type { IIssueServiceTokenArgs } from "../interfaces/IIssueServiceTokenArgs.ts";
import type { IServiceToken } from "../interfaces/IServiceToken.ts";
import { authenticateDemoService } from "./authenticateDemoService.ts";

/**
 * The client credentials grant of the service that manages the demos (policy
 * § 9.7 (3)): it authenticates at the internal address
 * (`authenticateDemoService`) and gets a JWT for the installation, with its
 * slug as `sub`, the operator address as `iss`, `platform` as `aud` and no
 * `tenantId`, valid 60 seconds. Only operations whose `x-fundus-permission`
 * is `demos` accept it. It never gets a JWT for itself in a tenant, a demo
 * included: any other `resource` or `audience` is `invalid_target`.
 *
 * @param context - The request.
 * @param input - The form body.
 * @returns The JWT, or why it is refused.
 */
export async function issueInstallationToken(
  context: IRequestContext,
  input: IIssueServiceTokenArgs,
): Promise<IResult<IServiceToken, IRequestError>> {
  const { body } = input;
  const service = await authenticateDemoService(context, { body });
  if (!service.isOk) return service;
  if (body.resource !== INSTALLATION_RESOURCE || (body.audience ?? PLATFORM_SLUG) !== PLATFORM_SLUG) {
    return err(oauthError("invalid_target", "This service only gets a JWT for the installation."));
  }
  const issuer = operatorIssuerOf();
  if (issuer === undefined) return err(internalError("The installation has no operator address."));
  const { slug } = service.value;
  const jwt = await signServiceJwt({ issuer, audience: PLATFORM_SLUG, subject: slug, clientId: slug });
  if (!jwt.isOk) return jwt;
  return ok({ access_token: jwt.value.token, token_type: "Bearer", expires_in: SERVICE_JWT_SECONDS });
}
