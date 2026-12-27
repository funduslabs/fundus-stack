import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { serviceJwtSecondsOf } from "../../../services/serviceJwtSecondsOf.ts";
import { signServiceJwt } from "../../../services/signServiceJwt.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { IIssueServiceTokenArgs } from "../interfaces/IIssueServiceTokenArgs.ts";
import type { IServiceToken } from "../interfaces/IServiceToken.ts";
import { activeTenantOf } from "./activeTenantOf.ts";
import { assertReceiver } from "./assertReceiver.ts";
import { authenticateService } from "./authenticateService.ts";
import { oauthError } from "../../../errors/oauthError.ts";

/** `urn:fundus:tenant:<tenantId>`. */
const TENANT_RESOURCE = /^urn:fundus:tenant:(.+)$/u;

/**
 * The token endpoint's client credentials grant (policy § 9.7 (3)): a
 * service of the installation authenticates as its own service account
 * (`401` `invalid_client` otherwise) and names the tenant in `resource` (on
 * a tenant host it defaults to that tenant, another one is `invalid_target`;
 * the operator address needs it) and the receiver in `audience` (default
 * `platform`). The tenant must exist and be active, the receiver must be
 * known and enabled (`assertReceiver`), else `invalid_target`. A tenant
 * that is being deleted gets one for `platform` alone, to confirm the
 * deletion with. The JWT has
 * the slug of the service as `sub` and `client_id`, the tenant, the receiver
 * as `aud`, and is valid 60 seconds
 * (`serviceJwtSecondsOf`).
 *
 * @param context - The request.
 * @param input - The form body.
 * @returns The JWT, or why it is refused.
 */
export async function issueServiceToken(
  context: IRequestContext,
  input: IIssueServiceTokenArgs,
): Promise<IResult<IServiceToken, IRequestError>> {
  const { body } = input;
  const service = await authenticateService(context, { body });
  if (!service.isOk) return service;
  const tenantId = namedTenantOf(context, body.resource);
  if (!tenantId.isOk) return tenantId;
  const audience = body.audience ?? "platform";
  const tenant = await activeTenantOf(tenantId.value, { isBeingDeleted: audience === "platform" });
  if (!tenant.isOk) return tenant;
  const receiver = await assertReceiver(context, {
    service: service.value,
    tenantId: tenantId.value,
    audience,
    canBeDisabled: true,
  });
  if (!receiver.isOk) return receiver;
  const lifetimeSeconds = serviceJwtSecondsOf(tenant.value);
  const jwt = await signServiceJwt({
    lifetimeSeconds,
    issuer: tenantIssuerOf(tenant.value),
    audience,
    subject: service.value.slug,
    tenantId: tenantId.value,
    clientId: service.value.slug,
  });
  if (!jwt.isOk) return jwt;
  return ok({ access_token: jwt.value.token, token_type: "Bearer", expires_in: lifetimeSeconds });
}

/** The tenant `resource` names, or the host's; another one than the host's, or the installation, is `invalid_target`. */
function namedTenantOf(
  context: IRequestContext,
  resource: string | undefined,
): IResult<string, IRequestError> {
  const host = context.tenant?.id;
  if (resource === undefined) {
    if (host !== undefined) return ok(host);
    return err(oauthError("invalid_request", "resource must name the tenant here."));
  }
  const named = TENANT_RESOURCE.exec(resource)?.[1];
  if (named === undefined) {
    return err(oauthError("invalid_target", "Only the service for demos gets a JWT for the installation."));
  }
  if (host !== undefined && named !== host) {
    return err(oauthError("invalid_target", "resource names another tenant than the host."));
  }
  return ok(named);
}
