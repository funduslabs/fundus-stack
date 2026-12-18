import { attemptSync, isUuid } from "@fundusstack/core";
import { decodeJwt } from "jose";
import { findTenantById } from "../repositories/findTenantById.ts";
import type { Tenant } from "../interfaces/Tenant.ts";
import type { RequestContext } from "../interfaces/RequestContext.ts";

/** A compact JWT: three base64url parts. */
const JWT_PATTERN = /^[\w-]+\.[\w-]+\.[\w-]+$/u;

/**
 * The tenant a JWT claims in `tenantId`, only to choose the tenant to verify
 * it against: `none` for a JWT without `tenantId` (an operator's), the tenant
 * when it is active (with `beingDeleted`, also when it is being deleted), and
 * `undefined` for anything else. The caller verifies the JWT for that tenant.
 */
export async function tenantOfJwt(
  context: RequestContext,
  input: { readonly token: string; readonly beingDeleted: boolean },
): Promise<Tenant | "none" | undefined> {
  if (!JWT_PATTERN.test(input.token)) return undefined;
  const claims = attemptSync(() => decodeJwt(input.token));
  if (!claims.isOk) return undefined;
  const { tenantId } = claims.value;
  if (tenantId === undefined) return "none";
  if (typeof tenantId !== "string" || !isUuid(tenantId)) return undefined;
  const tenant = await findTenantById(context, { tenantId });
  const served = tenant?.status === "active" || (input.beingDeleted && tenant?.status === "being_deleted");
  return served ? tenant : undefined;
}
