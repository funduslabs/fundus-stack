import { attemptSync, isUuid } from "@fundusstack/platform-sdk/core";
import { decodeJwt } from "jose";
import { findTenantById } from "../repositories/findTenantById.ts";
import type { ITenant } from "../interfaces/ITenant.ts";

/** A compact JWT: three base64url parts. */
const JWT_PATTERN = /^[\w-]+\.[\w-]+\.[\w-]+$/u;

/**
 * The tenant a JWT claims in `tenantId`, only to choose the tenant to verify
 * it against: `none` for a JWT without `tenantId` (an operator's), the tenant
 * when it is active (with `beingDeleted`, also when it is being deleted), and
 * `undefined` for anything else. The caller verifies the JWT for that tenant.
 *
 * @param input - The unverified JWT and whether a tenant that is being deleted is accepted.
 * @returns The tenant, `none`, or `undefined`.
 */
export async function tenantOfJwt(input: {
  readonly token: string;
  readonly isBeingDeleted: boolean;
}): Promise<ITenant | "none" | undefined> {
  if (!JWT_PATTERN.test(input.token)) return undefined;
  const claims = attemptSync(() => decodeJwt(input.token));
  if (!claims.isOk) return undefined;
  const { tenantId } = claims.value;
  if (tenantId === undefined) return "none";
  if (typeof tenantId !== "string" || !isUuid(tenantId)) return undefined;
  const tenant = await findTenantById({ tenantId });
  return tenant !== undefined && isServed(tenant, input.isBeingDeleted) ? tenant : undefined;
}

/** Whether a tenant is served: when it is active, and with `isBeingDeleted` also when it is being deleted. */
function isServed(tenant: ITenant, isBeingDeleted: boolean): boolean {
  return tenant.status === "active" || (isBeingDeleted && tenant.status === "being_deleted");
}
