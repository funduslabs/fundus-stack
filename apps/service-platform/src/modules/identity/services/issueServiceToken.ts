import { toHttpError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { SERVICE_JWT_SECONDS } from "../../../constants/SERVICE_JWT_SECONDS.ts";
import { signServiceJwt } from "../../../services/signServiceJwt.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { IssueTokenInput } from "../interfaces/IssueTokenInput.ts";
import type { ServiceToken } from "../interfaces/ServiceToken.ts";
import { activeTenantOf } from "./activeTenantOf.ts";
import { assertReceiver } from "./assertReceiver.ts";
import { authenticateService } from "./authenticateService.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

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
 * as `aud`, and is valid 60 seconds.
 */
export async function issueServiceToken(
  context: RequestContext,
  input: IssueTokenInput,
): Promise<ServiceToken> {
  const { body } = input;
  const service = await authenticateService(context, { body });
  const named = body.resource === undefined ? undefined : TENANT_RESOURCE.exec(body.resource)?.[1];
  if (context.tenant !== undefined && named !== undefined && named !== context.tenant.id) {
    throw toHttpError(oauthError("invalid_target", "resource names another tenant than the host."));
  }
  const tenantId = named ?? context.tenant?.id;
  if (tenantId === undefined)
    throw toHttpError(oauthError("invalid_request", "resource must name the tenant here."));
  const audience = body.audience ?? "platform";
  const tenant = await activeTenantOf(context, tenantId, { beingDeleted: audience === "platform" });
  await assertReceiver(context, { service, tenantId, audience, mayBeDisabled: true });
  const jwt = orThrowHttpError(
    await signServiceJwt(context, {
      issuer: tenantIssuerOf(context, tenant),
      audience,
      subject: service.slug,
      tenantId,
      clientId: service.slug,
    }),
  );
  return { access_token: jwt.token, token_type: "Bearer", expires_in: SERVICE_JWT_SECONDS };
}
